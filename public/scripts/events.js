/**
 * This script contains the custom component to handle click interaction in the AR scene.
 * It defines the animations for the doors and models that occur on click.
 *
 * @version 1.0
 * @name Ahmed Mansour
 * @date 6/20/2024
 *
 */

AFRAME.registerComponent("click-listener", {
  init: function () {

    // Check camera availability 
    this.checkCameraAvailability();
    // Bind the onClick function to this component instance and listen for click events on the scene
    this.onClick = this.onClick.bind(this);
    this.el.addEventListener("click", this.onClick);

    // Get references to elements in the scene to manipulate them easier
    this.initElements();

    // Tracking Variables
    this.initTrackingVariables();

    // Enable fog in the scene
    this.el.sceneEl.object3D.fog = new THREE.Fog(0x000000, 15, 20); // Fog color and density

    // Fetch and store folder information
    this.fetchMemberContent().then((content) => {


      this.labMembersContent = new Map(
        Array.from(content.entries()).sort((a, b) => a[0] - b[0])
      );
      this.totalButtons = this.labMembersContent.size;
      this.totalPages = Math.ceil(this.totalButtons / this.buttonsPerPage);
      // Initial button update
      this.updateButtons();
    });
    // Bind all external functions to this context
    this.bindFunctions();
  },

  initElements: function () {
    // Get references to all elements in the scene to manipulate them easier
    this.doorLeft = this.el.sceneEl.querySelector("#doorleft");
    this.doorRight = this.el.sceneEl.querySelector("#doorright");
    this.centerEntity = this.el.sceneEl.querySelector("#centerEntity");
    this.labMemberNumber = this.el.sceneEl.querySelector("#lab-member-number");
    this.labMemberName = this.el.sceneEl.querySelector("#lab-member-name");
    this.labMemberRole = this.el.sceneEl.querySelector("#lab-member-role");
    this.labMemberNote = this.el.sceneEl.querySelector("#lab-member-note");
    this.labMemberYearsActive = this.el.sceneEl.querySelector(
      "#lab-member-years-active"
    );
    this.labMemberStartYear = this.el.sceneEl.querySelector(
      "#lab-member-start-year"
    );
    this.labMemberEndYear = this.el.sceneEl.querySelector(
      "#lab-member-end-year"
    );
    this.modelCredit = this.el.sceneEl.querySelector("#model-credit");
    this.virtualRoomNumber = this.el.sceneEl.querySelector(
      "#virtual-room-number"
    );
    this.leftArrowButton = this.el.sceneEl.querySelector("#left-arrow-button");
    this.leftArrowContainer = this.el.sceneEl.querySelector(
      "#left-arrow-container"
    );
    this.rightArrowButton = this.el.sceneEl.querySelector(
      "#right-arrow-button"
    );
    this.rightArrowContainer = this.el.sceneEl.querySelector(
      "#right-arrow-container"
    );
    this.leftArrow = this.el.sceneEl.querySelector("#left-arrow");
    this.rightArrow = this.el.sceneEl.querySelector("#right-arrow");
    this.labMemberButtons = Array.from(
      this.el.sceneEl.querySelectorAll('[id^="ID"]')
    );
    this.labMemberButtonFrames = Array.from(
      this.el.sceneEl.querySelectorAll('[id^="frame-ID"]')
    );
    this.previousPageButton = this.el.sceneEl.querySelector("#previous-plane");
    this.previousPageButtonFrame = this.el.sceneEl.querySelector(
      "#previous-plane-frame"
    );
    this.nextPageButtonFrame =
      this.el.sceneEl.querySelector("#next-plane-frame");
    this.nextPageButton = this.el.sceneEl.querySelector("#next-plane");
    this.leftPanelMenuButton = this.el.sceneEl.querySelector(
      "#left-panel-menu-button"
    );
    this.rain =
      this.el.sceneEl.querySelector("#rain").components["particle-system"];
    this.topQuotes = this.el.sceneEl.querySelector("#top-quotes");
    this.bottomQuotes = this.el.sceneEl.querySelector("#bottom-quotes");
    this.leftLineDivider = this.el.sceneEl.querySelector("#left-line-divider");
    this.labMemberNumberBox = this.el.sceneEl.querySelector(
      "#labMemberNumberBox"
    );
    this.labMemberYearsBox =
      this.el.sceneEl.querySelector("#labMemberYearsBox");
    this.labMemberYearDash =
      this.el.sceneEl.querySelector("#labMemberYearDash");
    this.rightPanelBottomLeftButton = this.el.sceneEl.querySelector(
      "#right-panel-bottom-left-button"
    );
    this.rightPanelBottomLeftButtonText = this.el.sceneEl.querySelector(
      "#right-panel-bottom-left-button-text"
    );
    this.rightPanelBottomLeftButtonIcon = this.el.sceneEl.querySelector(
      "#right-panel-bottom-left-button-icon"
    );
    this.rightPanelBottomRightButton = this.el.sceneEl.querySelector(
      "#right-panel-bottom-right-button"
    );
    this.rightPanelBottomAnimationButton = this.el.sceneEl.querySelector(
      "#right-panel-bottom-animation-button"
    );
    this.rightPanelBottomLinkButton = this.el.sceneEl.querySelector(
      "#right-panel-bottom-link-button"
    );
    this.rightPanelBottomAnimationButtonText = this.el.sceneEl.querySelector(
      "#right-panel-bottom-animation-button-text"
    );
    this.rightPanelBottomAnimationButtonIcon = this.el.sceneEl.querySelector(
      "#right-panel-bottom-animation-button-icon"
    );
    this.marker = this.el.sceneEl.querySelector("#centerMarker");
    this.errorText = document.querySelector("#error-text");
    this.smokeEmitter =
      this.el.sceneEl.querySelector("#smoke").components["particle-system"];
    this.animationNum = 0;
    this.labMemberAudio = new Audio();
    this.doorOpenAudio = new Audio("assets/effects/dooropen.mp3");
    this.doorCloseAudio = new Audio("assets/effects/doorclose.mp3");
    this.doorButtonAudio = new Audio("assets/effects/doorbutton.mp3");
    this.secretFoundAudio = new Audio("assets/effects/secret.mp3");
  },

  initTrackingVariables: function () {
    this.labMembersContent = new Map();                                             // Lab member content
    this.doorsOpen = false;                                                         // Current state of doors
    this.pageNum = 1;                                                               // Current door page number
    this.maxPageNum = 2;                                                            // Max door page number
    this.isDoorAnimating = false;                                                   // Track if a door animation is in progress
    this.isModelAnimating = true;                                                   // Track if a model is playing an animation
    this.currentClip = null;                                                        // Currently playing animation clip
    this.currentLabMember = null;                                                   // Track the current lab member ID
    this.memberURL = null;                                                          // The current lab member URL
    this.hasAnimation = false;                                                      // Flag if model has included animations
    this.hasLink = false;                                                           // Flag if member data included URL
    //this.textAnimation = null;                                                    // Animation variable for text (Unused)
    this.buttonsPerPage = 12;                                                       // The number of buttons in a page
    this.totalButtons = 0;                                                          // Total number of buttons
    this.onModelLoaded = null;                                                      // Event listener for loading a model
    this.history = new IDHistory();                                                 // Object to track history of selected lab members
    this.pi = [3, 1, 4, 1, 5];                                                      // The first 5 digits of PI... for no reason
    this.modelParams = {                                                            // Allowed model parameters
      scale: "scale",
      position: "position",
      rotation: "rotation",
      color: "color",
      opacity: "opacity",
      visible: "visible",
      castShadow: "cast-shadow",
      receiveShadow: "receive-shadow",
    };
    //===========================================================================================================================================================//
    //                                      Animation Variables - Modify these to adjust animation timings and positionings                                      //
    //===========================================================================================================================================================//
    //--------------------------------------| Door Opening |-----------------------------------------------------------------------------------------------------//
    this.doorOpenDuration = 1000;                               // Duration of opening animation                                (Default: 1000)                  //            
    this.doorOpenPosition = 0.35;                               // Absolute value of x position of doors in its opened state    (Default: 0.35)                  //
    this.doorOpenEasing = "easeInOutQuad";                      // Easing                                                       (Default: "easeInOutQuad")       //
    //--------------------------------------| Door Closing |-----------------------------------------------------------------------------------------------------//
    this.doorCloseDuration = 1000;                              // Duration of closing animation                                (Default: 1000)                  //
    this.doorClosePosition = 0;                                 // Absolute value of x position of doors in its closed state    (Default: 0)                     //
    this.doorCloseEasing = "easeInOutQuad";                     // Easing                                                       (Default: "easeInOutQuad")       //
    //--------------------------------------| Model Enter |------------------------------------------------------------------------------------------------------//
    this.modelSpawnPosition = -2;                               // Inital spawn position of model before entering animation     (Default: -2)                    //
    this.modelEnterDuration = 1000;                             // Duration of entering animation                               (Default: 1000)                  //
    this.modelEnterPosition = 0.3;                              // Final y position of model upon entering                      (Default: 0.3)                   //
    this.modelEnterPause = 25;                                  // Time delay between doors opening and model movement          (Default: 25)                    //
    this.modelEnterEasing = "easeInOutQuad";                    // Easing                                                       (Default: "easeInOutQuad")       //
    //--------------------------------------| Model Exit |-------------------------------------------------------------------------------------------------------//
    this.modelExitDuration = 1000;                              // Duration of exiting animation                                (Default: 1000)                  //
    this.modelExitPosition = -2;                                // Final y position of model upon exiting                       (Default: 0)                     //
    this.modelExitEasing = "easeInOutQuad";                     // Easing                                                       (Default: "easeInOutQuad")       //
    //-------------------------------------| Miscellaneous |-----------------------------------------------------------------------------------------------------//
    this.doorOpenPause = 500;                                   // Time delay between click and door opening                    (Default: 500)                   //
    this.doorReopenPause = 500;                                 // Time delay between door closing and reopening                (Default: 500)                   //
    this.modelRotatePause = 5000;                               // Time delay between model appearing and rotation beginning    (Default: 300)                   //
    this.highlightDuration = 75;                                // Duration of button highlight upon click                      (Default: 75)                    //
    this.buttonColor = "#FFC904";                               // Default color of button planes                               (Default: "#FFC904")             //
    this.highlightColor = "#D0A50A";                            // Highlight color upon click                                   (Default: "#D0A50A"")            //
    this.unavailableColor = "#121212";                          // Button color when an error loading content occurs            (Default: "#FFC904")             //
    this.modelRotationSpeed = 0.001;                            // Speed of model rotation when rotation is specified           (Default  0.001)                 //
    this.noteMaximumSize = 0.03;                                // Largest allowable font size                                  (Default: 0.03)                  //
    this.overlayFadeOutPause = 1000;                            // Time delay to fade out overlay when entering AR page         (Default: 1000)                  //
    //===========================================================================================================================================================//
  },

  bindFunctions: function () {
    this.openDoors = this.openDoors.bind(this);
    this.closeDoors = this.closeDoors.bind(this);
    this.displayModel = this.displayModel.bind(this);
    this.hideModel = this.hideModel.bind(this);
    this.viewLabMember = this.viewLabMember.bind(this);
    this.hideModelAndCloseDoors = this.hideModelAndCloseDoors.bind(this);
    this.highlightButton = this.highlightButton.bind(this);
    this.onLeftArrowClick = this.onLeftArrowClick.bind(this);
    this.onRightArrowClick = this.onRightArrowClick.bind(this);
    this.highlightCurrentLabMemberButton =
      this.highlightCurrentLabMemberButton.bind(this);
    this.showLabMember = this.showLabMember.bind(this);
  },

fetchMemberContent: async function () {
  try {
    const response = await fetch("/members/count");
    const { numMembers } = await response.json();
    const labMembersContent = new Map();

    // now keys are numbers (1, 2, …), not padded strings
    for (let i = 1; i <= numMembers; i++) {
      const folderContent = await this.fetchFolderContent(i);
      labMembersContent.set(i, folderContent);
    }
    return labMembersContent;
  } catch (error) {
    console.error("Error fetching local content:", error);
    this.displayErrorMessage();
    return new Map();
  }
},


fetchFolderContent: async function (folderId) {
  const folderPath   = `assets/content/${folderId}`;
  const paramFilePath = `${folderPath}/param.json`;

  try {
    const response = await fetch(paramFilePath);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const paramData     = await response.json();
    const modelFileName = paramData.model.modelFile;
    const audioFileName = paramData.member.audioFile;

    // build URLs without ever padding the folder name
    const modelFileUrl = modelFileName
      ? `${folderPath}/${modelFileName}`
      : `${folderPath}/model.glb`;
    const audioFileUrl = audioFileName
      ? `${folderPath}/${audioFileName}`
      : null;

    return {
      modelUrl: modelFileUrl,
      jsonUrl:  paramFilePath,
      audioUrl: audioFileUrl,
      member:   paramData.member,
      model:    paramData.model,
    };
  } catch (error) {
    console.error("Error fetching folder content:", error);
    this.displayErrorMessage();
    return {};
  }
},

  displayErrorMessage: function () {
    this.errorText.setAttribute("visible", true);
  },

  nextPage: function () {
    // Ensure we're not exceeding the page count
    if (this.pageNum < this.totalPages) {
      this.pageNum++;
      this.updateButtons();

      // If we're on the last page, remove the Next Page button
      if (this.pageNum == this.totalPages)
        this.makeButtonInvisibleAndUnclickable(
          this.nextPageButton,
          this.nextPageButtonFrame
        );
      // After incrementing pageNum, enable Previous Page button
      this.makeButtonVisibleAndClickable(
        this.previousPageButton,
        this.previousPageButtonFrame
      );
    }
  },

  previousPage: function () {
    // Ensure we're staying in valid page range
    if (this.pageNum > 1) {
      this.pageNum--;
      this.updateButtons();

      // If we're on the first page, remove the Previous Page button
      if (this.pageNum == 1)
        this.makeButtonInvisibleAndUnclickable(
          this.previousPageButton,
          this.previousPageButtonFrame
        );
      // After decrementing pageNum, enable Next Page button
      this.makeButtonVisibleAndClickable(
        this.nextPageButton,
        this.nextPageButtonFrame
      );
    }
  },

  // Helper function to reduce boilerplate
  makeButtonVisibleAndClickable: function (buttonElement, frameElement) {
    buttonElement.setAttribute("visible", true);
    buttonElement.setAttribute("class", "clickable");
    if (frameElement) frameElement.setAttribute("visible", true);
  },

  // Helper function to reduce boilerplate
  makeButtonInvisibleAndUnclickable: function (buttonElement, frameElement) {
    buttonElement.setAttribute("visible", false);
    buttonElement.setAttribute("class", "");
    if (frameElement) frameElement.setAttribute("visible", false);
  },

  // Update the text on buttons
updateButtons: function () {
  const startIdx = (this.pageNum - 1) * this.buttonsPerPage;
  const entries  = Array.from(this.labMembersContent.entries());

  for (let i = 0; i < this.buttonsPerPage; i++) {
    const btnIdx       = i + 1;
    const buttonElement = document.querySelector(`#ID-${btnIdx}`);
    const textElement   = document.querySelector(`#text-${btnIdx}`);
    const frameElement  = document.querySelector(`#frame-ID-${btnIdx}`);
    const dataIndex     = startIdx + i;

    if (dataIndex < this.totalButtons) {
      const [labId, content] = entries[dataIndex];

      this.makeButtonVisibleAndClickable(buttonElement, frameElement);

      // store the zero‑based slot index
      buttonElement.dataset.index = dataIndex;
      // name is now a plain number
      buttonElement.setAttribute("name", labId);
      // display the number
      textElement.setAttribute("value", labId.toString().padStart(3, "0"));
    } else {
      this.makeButtonInvisibleAndUnclickable(buttonElement, frameElement);
    }
  }
},


  /**
   * Open the doors using ANIME to smoothly translate the doors
   *
   * @param callback The model
   */
  openDoors: function (callback) {
    // If doors are not open and all animations are finished
    if (!this.doorsOpen) {
      // Start the particle emitter
      this.smokeEmitter.startParticles();
      // Animate the doors to open
      AFRAME.ANIME({
        targets: [
          this.doorLeft.object3D.position,
          this.doorRight.object3D.position,
        ],
        x: (obj) =>
          obj === this.doorLeft.object3D.position
            ? -this.doorOpenPosition
            : this.doorOpenPosition,
        duration: this.doorOpenDuration,
        easing: this.doorOpenEasing,
        update: () => {
          this.doorLeft.setAttribute(
            "position",
            this.doorLeft.object3D.position
          );
          this.doorRight.setAttribute(
            "position",
            this.doorRight.object3D.position
          );
        },
        complete: () => {
          // Once complete, mark doors as open
          this.doorsOpen = true;
          // Start the callback to begin the model animation
          if (callback) callback();
        },
      });
    }
  },

  /**
   * Close the doors using ANIME to smoothly translate the doors
   *
   * @param callback The model
   */
  closeDoors: function (callback) {
    if (this.doorsOpen) {
      AFRAME.ANIME({
        targets: [
          this.doorLeft.object3D.position,
          this.doorRight.object3D.position,
        ],
        x: this.doorClosePosition,
        duration: this.doorCloseDuration,
        easing: this.doorCloseEasing,
        update: () => {
          this.doorLeft.setAttribute(
            "position",
            this.doorLeft.object3D.position
          );
          this.doorRight.setAttribute(
            "position",
            this.doorRight.object3D.position
          );
        },
        complete: () => {
          this.doorsOpen = false;
          if (callback) callback();
        },
      });
    }
  },

  /**
   * Move the 3D model using ANIME
   *
   */
  displayModel: function () {
    AFRAME.ANIME({
      targets: this.centerEntity.object3D.position,
      y: this.modelEnterPosition,
      duration: this.modelEnterDuration,
      easing: this.modelEnterEasing,
      update: () => {
        this.centerEntity.setAttribute(
          "position",
          this.centerEntity.object3D.position
        );
      },
      complete: () => {
        this.isDoorAnimating = false;
      },
    });
  },

  /**
  * Move the 3D model using ANIME
  *
  */
  hideModel: function (callback) {
    AFRAME.ANIME({
      targets: this.centerEntity.object3D.position,
      y: this.modelExitPosition,
      duration: this.modelExitDuration,
      easing: this.modelExitEasing,
      update: () => {
        this.centerEntity.setAttribute(
          "position",
          this.centerEntity.object3D.position
        );
      },
      complete: () => {
        if (callback) callback();
      },
    });
  },

  // writeText: function (element, text, speed = 10) {
  //   let currentIndex = 0;
  //   const textLength = text.length;

  //   // Store the animation instance
  //   this.textAnimation = AFRAME.ANIME({
  //     targets: { index: currentIndex },
  //     index: textLength,
  //     easing: "linear",
  //     duration: speed * textLength, // Total duration based on speed and text length
  //     update: (anim) => {
  //       const currentProgress = anim.animations[0].currentValue; // Get current value of the animation
  //       const currentText = text.substring(0, Math.ceil(currentProgress)); // Update text content
  //       element.setAttribute("value", currentText);
  //     },
  //     complete: () => {
  //       element.setAttribute("value", text); // Set final text value after animation completes
  //     },
  //   });
  // },

  // stopTextAnimation: function () {
  //   if (this.textAnimation) this.textAnimation.pause();
  // },

  remove: function () {
    // Clean up by removing the event listener if the component is removed
    this.el.sceneEl.removeEventListener("click", this.onClick);
  },

  /**
   * The entry point for handling click interactions.
   */
  onClick: function (evt) {
  // prevent overlap
  if (this.isDoorAnimating) return;
  this.playDoorButtonAudio();

  const clickedId = evt.detail.intersectedEl.id;
  switch (clickedId) {
    case "previous-plane":
      this.highlightButton(evt.detail.intersectedEl);
      this.previousPage();
      return;
    case "next-plane":
      this.highlightButton(evt.detail.intersectedEl);
      this.nextPage();
      return;
    case "left-arrow-button":
      this.highlightButton(evt.detail.intersectedEl);
      this.hasAnimation = false;
      this.hasLink      = false;
      this.onLeftArrowClick();
      return;
    case "right-arrow-button":
      this.highlightButton(evt.detail.intersectedEl);
      this.hasAnimation = false;
      this.hasLink      = false;
      this.onRightArrowClick();
      return;
    case "left-panel-menu-button":
      this.hideModelAndCloseDoors(() => {
        this.showMenuButtons();
        this.hideLabMemberObjects();
        this.hideRightPanelButtons();
        this.clearLabMemberInfo();
        this.currentLabMember = null;
        this.hasAnimation     = false;
        this.hasLink          = false;
        this.egg();
      });
      return;
    case "right-panel-bottom-link-button":
    case "right-panel-bottom-right-button":
      window.open(this.memberURL, "_blank");
      return;
    case "right-panel-bottom-animation-button":
    case "right-panel-bottom-left-button":
      this.toggleModelAnimation();
      return;
    default:
      // fallthrough to ID- buttons
  }

  // ignore anything not an ID- button
  if (!clickedId.startsWith("ID-")) return;

  const buttonEl = evt.detail.intersectedEl;
  const labId    = parseInt(buttonEl.getAttribute("name"), 10);
  const dataIdx  = parseInt(buttonEl.dataset.index,       10);

  // already selected?
  if (this.currentLabMember?.labId === labId) return;

  this.currentLabMember = { labId, index: dataIdx };
  this.hideMenuButtons();
  this.showLabMemberObjects();

  if (this.doorsOpen) {
    this.hideModelAndCloseDoors(() => {
      setTimeout(() => {
        this.playDoorCloseAudio();
        this.viewLabMember(this.currentLabMember);
      }, this.doorReopenPause);
    });
  } else {
    this.viewLabMember(this.currentLabMember);
  }
},


  hideMenuButtons: function () {
    if (this.currentLabMember) {
      this.labMemberButtons.forEach((button) => {
        this.makeButtonInvisibleAndUnclickable(button);
      });
      this.labMemberButtonFrames.forEach((frame) => {
        frame.setAttribute("visible", "false");
      });
      this.makeButtonInvisibleAndUnclickable(
        this.nextPageButton,
        this.nextPageButtonFrame
      );
      this.makeButtonInvisibleAndUnclickable(
        this.previousPageButton,
        this.previousPageButtonFrame
      );
    }
  },

  showMenuButtons: function () {
    this.updateButtons();
    this.nextPageButton.setAttribute("visible", this.pageNum < this.totalPages);
    this.nextPageButton.setAttribute(
      "class",
      this.pageNum < this.totalPages ? "clickable" : ""
    );
    this.nextPageButtonFrame.setAttribute(
      "visible",
      this.pageNum < this.totalPages
    );
    this.previousPageButton.setAttribute("visible", this.pageNum > 1);
    this.previousPageButton.setAttribute(
      "class",
      this.pageNum > 1 ? "clickable" : ""
    );
    this.previousPageButtonFrame.setAttribute("visible", this.pageNum > 1);
  },

  showLabMemberObjects: function () {
    this.makeButtonVisibleAndClickable(this.leftPanelMenuButton);
    this.leftLineDivider.setAttribute("visible", true);
    this.topQuotes.setAttribute("visible", true);
    this.bottomQuotes.setAttribute("visible", true);
    this.labMemberNumberBox.setAttribute("visible", true);
    this.labMemberYearsBox.setAttribute("visible", true);
    this.labMemberYearDash.setAttribute("visible", true);
    this.labMemberYearDash.setAttribute("visible", true);
    this.labMemberYearsActive.setAttribute("visible", true);
    this.leftArrow.setAttribute("visible", true);
    this.leftArrowButton.setAttribute("class", "clickable");
    this.leftArrowContainer.setAttribute("visible", true);
    this.rightArrow.setAttribute("visible", true);
    this.rightArrowButton.setAttribute("class", "clickable");
    this.rightArrowContainer.setAttribute("visible", true);
  },

  hideLabMemberObjects: function () {
    this.makeButtonInvisibleAndUnclickable(this.leftPanelMenuButton);
    this.leftLineDivider.setAttribute("visible", false);
    this.topQuotes.setAttribute("visible", false);
    this.bottomQuotes.setAttribute("visible", false);
    this.labMemberNumberBox.setAttribute("visible", false);
    this.labMemberYearsBox.setAttribute("visible", false);
    this.labMemberYearDash.setAttribute("visible", false);
    this.labMemberYearsActive.setAttribute("visible", false);
    this.modelCredit.setAttribute("value", "");
    this.leftArrow.setAttribute("visible", false);
    this.leftArrowButton.setAttribute("class", "");
    this.leftArrowContainer.setAttribute("visible", false);
    this.rightArrow.setAttribute("visible", false);
    this.rightArrowButton.setAttribute("class", "");
    this.rightArrowContainer.setAttribute("visible", false);
  },

  hideRightPanelButtons: function () {
    this.makeButtonInvisibleAndUnclickable(this.rightPanelBottomLeftButton);
    this.makeButtonInvisibleAndUnclickable(this.rightPanelBottomRightButton);
    this.makeButtonInvisibleAndUnclickable(
      this.rightPanelBottomAnimationButton
    );
    this.makeButtonInvisibleAndUnclickable(this.rightPanelBottomLinkButton);
  },

  clearLabMemberInfo: function () {
    this.labMemberNumber.setAttribute("value", "");
    this.labMemberName.setAttribute("value", "");
    this.labMemberRole.setAttribute("value", "");
    this.labMemberNote.setAttribute("value", "");
    this.labMemberStartYear.setAttribute("value", "");
    this.labMemberEndYear.setAttribute("value", "");
  },

  setPanelButtons: function () {
    if (this.hasAnimation && this.hasLink) {
      // Enable the two button setup
      this.makeButtonVisibleAndClickable(this.rightPanelBottomLeftButton);
      this.makeButtonVisibleAndClickable(this.rightPanelBottomRightButton);
    } else if (this.hasAnimation) {
      // Enable only the animation button
      this.makeButtonVisibleAndClickable(this.rightPanelBottomAnimationButton);
    } else if (this.hasLink) {
      // Enable only the link button
      this.makeButtonVisibleAndClickable(this.rightPanelBottomLinkButton);
    }
  },

  resetModelAnimation: function () {
    this.isModelAnimating = false;
    this.rightPanelBottomLeftButtonText.setAttribute(
      "value",
      "Pause Animation"
    );
    this.rightPanelBottomLeftButtonIcon.setAttribute("src", "#pauseIcon");
    this.rightPanelBottomAnimationButtonText.setAttribute(
      "value",
      "Pause Animation"
    );
    this.rightPanelBottomAnimationButtonIcon.setAttribute("src", "#pauseIcon");
    if (this.hasAnimation) {
      this.currentClip.play();
      this.currentClip.setEffectiveTimeScale(1);
    }
  },

  toggleModelAnimation: function () {
    if (!this.isModelAnimating) {
      if (this.hasLink) {
        this.rightPanelBottomLeftButtonText.setAttribute(
          "value",
          "Play Animation"
        );
        this.rightPanelBottomLeftButtonIcon.setAttribute("src", "#playIcon");
      } else {
        this.rightPanelBottomAnimationButtonText.setAttribute(
          "value",
          "Play Animation"
        );
        this.rightPanelBottomAnimationButtonIcon.setAttribute(
          "src",
          "#playIcon"
        );
      }

      this.currentClip.halt();
    } else {
      if (this.hasLink) {
        this.rightPanelBottomLeftButtonText.setAttribute(
          "value",
          "Pause Animation"
        );
        this.rightPanelBottomLeftButtonIcon.setAttribute("src", "#pauseIcon");
      } else {
        this.rightPanelBottomAnimationButtonText.setAttribute(
          "value",
          "Pause Animation"
        );
        this.rightPanelBottomAnimationButtonIcon.setAttribute(
          "src",
          "#pauseIcon"
        );
      }
      this.currentClip.play();
      this.currentClip.setEffectiveTimeScale(1);
    }
    this.isModelAnimating = !this.isModelAnimating;
  },

  highlightButton: function (plane) {
    // Change the button color to highlight color
    plane.setAttribute("material", "color", this.highlightColor);

    // Revert back to the original color after the highlight duration
    setTimeout(() => {
      plane.setAttribute("material", "color", this.buttonColor);
    }, this.highlightDuration);
  },

onLeftArrowClick: function () {
  if (!this.currentLabMember) return;

  const prevId = this.currentLabMember.labId - 1;
  if (prevId < 1) return;

  this.currentLabMember.labId = prevId;
  this.currentLabMember.index--;

  // crossed back into previous page?
  if (this.currentLabMember.index < (this.pageNum - 1) * this.buttonsPerPage) {
    this.pageNum = Math.max(this.pageNum - 1, 1);
    this.updateButtons();
  }
  this.showLabMember(this.currentLabMember);
},



onRightArrowClick: function () {
  if (!this.currentLabMember) return;

  const nextId = this.currentLabMember.labId + 1;
  if (nextId > this.totalButtons) return;

  this.currentLabMember.labId = nextId;
  this.currentLabMember.index++;

  // crossed into next page?
  if (this.currentLabMember.index >= this.pageNum * this.buttonsPerPage) {
    this.pageNum = Math.min(this.pageNum + 1, this.totalPages);
    this.updateButtons();
  }
  this.showLabMember(this.currentLabMember);
},


  playLabMemberAudio: function (audioUrl) {
    this.labMemberAudio.src = audioUrl;
    this.labMemberAudio.play();
  },

  stopLabMemberAudio: function () {
    this.labMemberAudio.pause();
  },

  playDoorOpenAudio: function () {
    this.doorOpenAudio.play();
  },

  playDoorCloseAudio: function () {
    this.doorCloseAudio.play();
  },

  playDoorButtonAudio: function () {
    this.doorButtonAudio.play();
  },

  playSecretFoundAudio: function () {
    this.secretFoundAudio.play();
  },

  viewLabMember: function (labMember) {
    // Track the current lab member
    this.currentLabMember = labMember;
    this.labMemberNote.setAttribute("value", "");
    this.modelCredit.setAttribute("value", "");
    this.animationNum = 0;
    this.history.add(labMember.labId);
    // Check if the markerID exists in the labMembersContent Map
    const labMemberContent = this.labMembersContent.get(labMember.labId);
  if (!labMemberContent) {
    console.error("Lab member content not found for id", labMember.labId);
    return;
    }    
    if (labMemberContent.model) {
      // Apply specified model parameters
      for (const [key, attr] of Object.entries(this.modelParams)) {
        if (labMemberContent.model[key]) {
          console.log("setting param ", key);
          this.centerEntity.setAttribute(attr, labMemberContent.model[key]);
        } else {
          // Set default values
          switch (attr) {
            case "scale":
              this.centerEntity.setAttribute(attr, "1 1 1");
              break;
            case "position":
              this.centerEntity.setAttribute(attr, "0 0 0");
              break;
            case "rotation":
              this.centerEntity.setAttribute(attr, "-90 0 0");
              break;
            case "color":
              this.centerEntity.setAttribute(attr, "#ffffff");
              break;
            case "opacity":
              this.centerEntity.setAttribute(attr, "1");
              break;
            case "visible":
              this.centerEntity.setAttribute(attr, "true");
              break;
            case "cast-shadow":
              this.centerEntity.setAttribute(attr, "true");
              break;
            case "receive-shadow":
              this.centerEntity.setAttribute(attr, "true");
              break;
          }
        }
      }
    }
    // Set the gltf-model attribute of the center entity to the model URL
    this.centerEntity.setAttribute("gltf-model", labMemberContent.modelUrl);
    // Set the spawn position of the model
    this.centerEntity.object3D.position.y = this.modelSpawnPosition + this.centerEntity.getAttribute("position").y;
    // If lab member included a link
    if (labMemberContent.member.link) {
      this.hasLink = true;
      this.memberURL = labMemberContent.member.link;
    }

    // If lab member included an animation index
    if (labMemberContent.model.animationIndex) {
      this.animationNum = parseInt(labMemberContent.model.animationIndex);
    }

    // If model must be credited
    if (labMemberContent.model.credit) {
      this.modelCredit.setAttribute("value", labMemberContent.model.credit);
    }

    // Wait for model to be loaded
    const onModelLoaded = () => {
      const model = this.centerEntity.getObject3D("mesh");

      if (model) {
        // Check for animations in the loaded model
        if (model.animations && model.animations.length > 0) {
          this.hasAnimation = true;
          // Create a mixer to play the animations
          this.mixer = new THREE.AnimationMixer(model);
          this.clips = model.animations;

          // Play the animation
          this.currentClip = this.mixer.clipAction(
            this.clips[this.animationNum]
          );
          this.currentClip.play();

          // Update the animation on each frame
          this.tick = (time, deltaTime) => {
            if (this.mixer) this.mixer.update(deltaTime / 1000);
          };
          this.el.sceneEl.addBehavior(this);
        }

        // Rotate the model if specified
        if (labMemberContent.model.rotate) {
          setTimeout(() => {
            this.tick = (time, deltaTime) => {
              // Continuously rotate the model around the Y-axis
              model.rotation.y += deltaTime * this.modelRotationSpeed;
            };
            this.el.sceneEl.addBehavior(this);
          }, this.modelRotatePause);

        }
      }

      // Set the panel buttons here to ensure animations are checked before
      this.hideRightPanelButtons();
      this.setPanelButtons();
      this.resetModelAnimation();

      
      // Dynamically set the font size depending on character length
      if (labMemberContent.member.note) {
        this.labMemberNote.setAttribute(
          "font-size",
          Math.max(
            0.07 -
            (labMemberContent.member.note.length / 100) *
            (0.07 - this.noteMaximumSize),
            this.noteMaximumSize
          )
        );
      }

    // Set the value of the text attributes to the extracted information
      this.labMemberNumber.setAttribute("value", labMemberContent.member.labID);
      this.labMemberName.setAttribute("value", labMemberContent.member.name);
      this.labMemberRole.setAttribute("value", labMemberContent.member.role);
      this.labMemberNote.setAttribute("value", labMemberContent.member.note);
      this.labMemberStartYear.setAttribute(
        "value",
        labMemberContent.member.startYear == null
          ? "2024"
          : labMemberContent.member.startYear
      );
      this.labMemberEndYear.setAttribute(
        "value",
        labMemberContent.member.endYear == null
          ? "Present"
          : labMemberContent.member.endYear
      );
      this.virtualRoomNumber.setAttribute(
        "value",
        labMemberContent.member.labID
      );

      if (labMemberContent.audioUrl)
        this.playLabMemberAudio(labMemberContent.audioUrl);

      // Now that the model and info are ready, open the doors and display the model
      this.isDoorAnimating = true;
      setTimeout(() => {
        // Play door opening sound
        this.playDoorOpenAudio();
        this.openDoors(() => {
          // Small delay before moving model
          setTimeout(() => {
            this.displayModel();
          }, this.modelEnterPause);
        });
      }, this.doorOpenPause);
    };
    // Add the event listener with the named function
    this.centerEntity.addEventListener("model-loaded", onModelLoaded);

    // Store the event handler reference to use for removing the listener
    this.onModelLoaded = onModelLoaded;
  },

  hideModelAndCloseDoors: function (callback) {
    // Stop the particle emitter
    this.smokeEmitter.stopParticles();
    this.centerEntity.setAttribute("gltf-model", null);
    this.centerEntity.removeEventListener("model-loaded", this.onModelLoaded);
    this.playDoorCloseAudio();
    this.stopLabMemberAudio();
    this.isDoorAnimating = true;
    this.hideModel(() => {
      this.closeDoors(callback);
    });
    this.isDoorAnimating = false;
  },

  // Does nothing, no need to look here
  egg: function () {
    if (this.history.checkPattern(this.pi)) {
      this.playSecretFoundAudio();
      this.startRain();
    }
  },

  showLabMember: function (labMember) {
    if (this.isDoorAnimating) return;

    if (this.doorsOpen) {
      this.isDoorAnimating = true;
      this.hideModelAndCloseDoors(() => {
        this.viewLabMember(labMember);
      });
    } else {
      this.viewLabMember(labMember);
    }
  },

  highlightCurrentLabMemberButton: function () {
    this.labMemberButtons.forEach((button) => {
      const buttonName = button.getAttribute("name");
      const buttonId = parseInt(buttonName);
      if (buttonId === this.currentLabMember)
        button.setAttribute("color", this.highlightColor);
      else button.setAttribute("color", this.buttonColor);
    });
  },

  startRain: function () {
    this.rain.startParticles();
  },

  checkCameraAvailability: function () {
    const overlay = document.getElementById("overlay");

    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
      this.showNoCameraFallback();
      this.fadeOutOverlay(overlay);
      return;
    }

    navigator.mediaDevices.enumerateDevices()
      .then((devices) => {
        const videoInputs = devices.filter((device) => device.kind === "videoinput");

        if (videoInputs.length === 0) {
          this.showNoCameraFallback();
        } else {
          this.hideNoCameraFallback();
        }

        this.fadeOutOverlay(overlay);
      })
      .catch((err) => {
        console.error("Error enumerating devices: ", err);
        this.showNoCameraFallback();
        this.fadeOutOverlay(overlay);
      });
  },

  fadeOutOverlay: function (overlay) {
    if (overlay) {
      overlay.style.opacity = "0"; // Set opacity to 0
      setTimeout(() => {
        overlay.remove(); // Completely remove it from the DOM
      }, this.overlayFadeOutPause);
    }
  },


  showNoCameraFallback: function () {
    // Hide the AR scene and display the fallback message.
    const arScene = document.querySelector("a-scene");
    if (arScene) {
      arScene.style.display = "none";
    }
    const noCameraDiv = document.getElementById("noCamera");
    if (noCameraDiv) {
      noCameraDiv.style.display = "flex";
    }
  },

  hideNoCameraFallback: function () {
    // Show the AR scene and hide the fallback message.
    const arScene = document.querySelector("a-scene");
    if (arScene) {
      arScene.style.display = "block";
    }
    const noCameraDiv = document.getElementById("noCamera");
    if (noCameraDiv) {
      noCameraDiv.style.display = "none";
    }
  }
});

class IDHistory {
  constructor(maxSize = 5) {
    this.maxSize = maxSize;
    this.history = [];
  }

  add(id) {
    // Add new ID
    this.history.push(id);

    // Remove the oldest ID if needed
    if (this.history.length > this.maxSize) {
      this.history.shift();
    }
  }

  getHistory() {
    return this.history;
  }

  checkPattern(pattern) {
    return JSON.stringify(this.history) === JSON.stringify(pattern);
  }
}
