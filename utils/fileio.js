const fsPromises = require("fs").promises;
const path = require("path");

const CONTENTDIR = "./public/assets/content";
const MODELDEFAULT = {
    "position" : "0 0 0",
    "scale" : "0.5 0.5 0.5",
    "rotate" : true
};

// Get the number of entries in /content
async function readNumMembers(req, res, next) {
    console.log("Attempting to read num members");
    
    try {
        const files = await fsPromises.readdir(CONTENTDIR);
        req.numMembers = (files.length);
        next();
    } catch (err) {
        console.error(err);
        next(err);
    }
}

async function renameMemberFolder(oldFolder, newFolder) {
    const oldPath = path.join(CONTENTDIR, oldFolder);
    const newPath = path.join(CONTENTDIR, newFolder);
    const renameFolderPromise = await fsPromises.rename(oldPath, newPath);
    return renameFolderPromise;
}

async function rmMemberFolder(folderName) {
    const rmPath = path.join(CONTENTDIR, folderName);
    const rmFolderPromise = await fsPromises.rm(rmPath, { recursive: true });
    return rmFolderPromise;
}

// Create an empty folder for new member content
async function makeMemberFolder(folderName) {
    const newPath = path.join(CONTENTDIR, folderName);
    const newFolderPromise = await fsPromises.mkdir(newPath);
    return newFolderPromise;
}

// Returns true if a folder already exists for the given ID
async function memberFolderExists(folderName) {
    const checkPath = path.join(CONTENTDIR, folderName);
    try {
        await fsPromises.access(checkPath, fsPromises.constants.F_OK);
        return true;
    } catch (err) {
        return false;
    }
}

// Save an uploaded file to the corresponding member record
async function saveContentFile(uploadPath, memberFolder, fileName) {
    const newPath = path.join(CONTENTDIR, memberFolder, fileName);
    const renamePromise = await fsPromises.rename(uploadPath, newPath);
    return renamePromise;
}

// Read JSON metadata for a single member
async function readMemberParam(folder) {
    try {
        const paramPath = path.join(CONTENTDIR, folder, "param.json");
        const paramStr = await fsPromises.readFile(paramPath, { encoding: "utf8" });
        return JSON.parse(paramStr);
    } catch (err) {
        console.error("Error fetching content/" + folder);
        return null;
    }
}

// Read JSON metadata for every member and return as a list
async function readMemberParams(req, res, next) {
    // Get folders in content dir as a str list
    let folders;
    console.log("Attempting to read member params");
    try {
        folders = await fsPromises.readdir(CONTENTDIR);
        // Sort numerically
        folders.sort((a, b) => parseInt(a) - parseInt(b));
    } catch (err) {
        console.log(err);
        next(err);
    }
    // Get JSON object for each member
    let memberParams = [];
    for (const folder of folders) {
        const paramJSON = await readMemberParam(folder);
        if (paramJSON) {
            memberParams.push(paramJSON);
        }
    }
    req.paramList = memberParams;
    next();
}

// Write a JSON metadata file to a member content folder
async function writeMemberParam(memberFolder, member, modelName, modelParam=MODELDEFAULT) {
    const filePath = path.join(CONTENTDIR, memberFolder, "param.json");
    let model = {};

    // Only save model param if member has a model file
    if (modelName != null) {
        modelParam.name = modelName;
        model = modelParam;
    }

    // Create JSON object with member params
    const json = {"member" : member, "model" : model};
    // Convert JSON object to string and write to file
    const params = JSON.stringify(json, null, 2);
    const writePromise = await fsPromises.writeFile(filePath, params);
    return writePromise;
}

module.exports = {
    readNumMembers,
    readMemberParam,
    readMemberParams,
    renameMemberFolder,
    makeMemberFolder,
    saveContentFile,
    writeMemberParam,
    rmMemberFolder
};
