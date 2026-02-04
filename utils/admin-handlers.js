const io = require("../utils/fileio");

// Check whether request body contains required fields
function reqBodyIsValid(body) {
    return body.name && body.labID && body.role && body.startYear;
}

// Parse request fields and create new member object
function constructMember(body) {
    if (!reqBodyIsValid(body))
        throw new Error("Required field(s) missing in form data!");

    // Parse required fields
    const newMember = {
        "name" : body.name,
        "labID" : body.labID,
        "role" : body.role,
        "startYear" : body.startYear,
    };

    // Parse optional fields
    const optionalFields = ["endYear", "link", "audio", "note"];
    optionalFields.forEach(field => {
        if (body[field] !== undefined) {
            newMember[field] = body[field];
        }
    });

    return newMember;
}

// Parse request data for a new member entry
function parseEntry(req, res, next) {
    // Parse text fields
    try {
        const newMember = constructMember(req.body);
        req.member = newMember;

        const newModel = req.body.modelParams;
        req.modelParam = newModel != "" ? JSON.parse(newModel) : undefined;
        next();
    } catch (err) {
        console.error(err);
        next(err);
    }
}

// Helper function for saving files and metadata
async function saveContent(req, res, next) {
    try {
        let modelName = null;
        if (req.files["modelFile"]) {
            const modelFile = req.files["modelFile"][0];
            await io.saveContentFile(modelFile.path, req.entryDir, modelFile.originalname);
            modelName = modelFile.originalname;
        }
        if (req.files["audioFile"]) {
            const audioFile = req.files["audioFile"][0];
            await io.saveContentFile(audioFile.path, req.entryDir, audioFile.originalname);
            req.member.audioFile = audioFile.originalname;
        }

        // Create params.json
        await io.writeMemberParam(req.entryDir, req.member, modelName, req.modelParam);
    } catch (err) {
        console.error("Error saving content!");
        next(err);
    }
}

// Write and format parsed data to a new member entry
async function writeNewEntry(req, res, next) {
  // Normalize the directory name to a plain number (no leading zeros)
  const dirName = String(parseInt(req.member.labID, 10));

  // 1) Create the numeric folder
  try {
    await io.makeMemberFolder(dirName);
  } catch (err) {
    console.error("Error writing new member entry!", err);
    return next(err);
  }

  // 2) Point saveContent at that numeric folder
  req.entryDir = dirName;

  // 3) Save uploaded files + write param.json (with padded labID inside)
  await saveContent(req, res, next);

  next();
}

// Write and format parsed data to edit an existing member entry
async function writeEdit(req, res, next) {
  // Compute old & new dir names without padding
  const oldDir = String(parseInt(req.params.labID, 10));
  const newDir = String(parseInt(req.member.labID, 10));

  // If the ID changed, rename the folder
  if (newDir !== oldDir) {
    try {
      // Check for a conflicting folder
      if (await io.memberFolderExists(newDir)) {
        const err = new Error("Directory already exists!");
        err.code = "EEXIST";
        throw err;
      }
      await io.renameMemberFolder(oldDir, newDir);
    } catch (err) {
      console.error("Error editing member entry!", err);
      return next(err);
    }
  }

  // Point saveContent at the numeric folder
  req.entryDir = newDir;

  // Overwrite param.json and files in that numeric folder
  await saveContent(req, res, next);

  next();
}

// Delete folder for an existing member entry
async function deleteEntry(req, res, next) {
  // Use the numeric directory name
  const dirName = String(parseInt(req.params.labID, 10));
  try {
    await io.rmMemberFolder(dirName);
    next();
  } catch (err) {
    console.error("Error deleting folder", err);
    next(err);
  }
}

module.exports = {
    parseEntry, writeNewEntry, writeEdit, deleteEntry
};
