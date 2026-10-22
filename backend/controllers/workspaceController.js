const Workspace = require("../models/Workspace");
const calculateWorkspaceMatch = require("../utils/matchWorkspace");
const { recordSearch } = require("../utils/searchAnalytics");
const MAX_WORKSPACE_IMAGES = 8;

// =========================================
// CREATE WORKSPACE
// SPACE OWNER ONLY
// =========================================

const createWorkspace = async (req, res) => {
  try {
    const {
      name,
      description,
      workspaceType,
      capacity,
      area,
      location,
      pricing,
      amenities,
      images,
      availability,
    } = req.body;

    if (images !== undefined && (!Array.isArray(images) || images.length > MAX_WORKSPACE_IMAGES)) {
      return res.status(400).json({ message: `Workspace images must be a list of no more than ${MAX_WORKSPACE_IMAGES} photos.` });
    }

    // -----------------------------------------
    // VALIDATION
    // -----------------------------------------

    if (
      !name ||
      !description ||
      !workspaceType ||
      !capacity ||
      !area ||
      !location?.address ||
      !location?.city ||
      !location?.state
    ) {
      return res.status(400).json({
        message:
          "Name, description, workspace type, capacity, area and location are required.",
      });
    }

    // -----------------------------------------
    // CREATE WORKSPACE
    // -----------------------------------------

    const workspace = await Workspace.create({
      name,
      description,
      owner: req.user.userId,
      workspaceType,
      capacity,
      area,
      location,
      pricing,
      amenities,
      images,
      availability,
      verificationStatus: "PENDING",
      isActive: true,
    });

    res.status(201).json({
      message: "Workspace created successfully",
      workspace,
    });
  } catch (error) {
    console.error("Create workspace error:", error);

    res.status(500).json({
      message: "Server error while creating workspace",
    });
  }
};

// =========================================
// GET ALL WORKSPACES
// PUBLIC
// WITH SEARCH & FILTERS
// =========================================

const getWorkspaces = async (req, res) => {
  try {
    const {
      city,
      state,
      workspaceType,
      capacity,
      minCapacity,
      maxCapacity,
      minArea,
      maxArea,
      maxPrice,
      availability,
      amenities,
      search,
    } = req.query;

    // -----------------------------------------
    // BASE FILTER
    // -----------------------------------------

    const filter = {
      isActive: true,
      verificationStatus: "APPROVED",
    };

    // -----------------------------------------
    // LOCATION FILTERS
    // -----------------------------------------

    if (city) {
      filter["location.city"] = {
        $regex: city.trim(),
        $options: "i",
      };
    }

    if (state) {
      filter["location.state"] = {
        $regex: state.trim(),
        $options: "i",
      };
    }

    // -----------------------------------------
    // WORKSPACE TYPE
    // -----------------------------------------

    if (workspaceType) {
      filter.workspaceType = workspaceType;
    }

    // -----------------------------------------
    // CAPACITY FILTERS
    // -----------------------------------------

    if (capacity) {
      const capacityNumber = Number(capacity);

      if (!Number.isNaN(capacityNumber)) {
        filter.capacity = {
          $gte: capacityNumber,
        };
      }
    }

    if (minCapacity || maxCapacity) {
      filter.capacity = {};

      if (minCapacity) {
        const minCapacityNumber = Number(minCapacity);

        if (!Number.isNaN(minCapacityNumber)) {
          filter.capacity.$gte = minCapacityNumber;
        }
      }

      if (maxCapacity) {
        const maxCapacityNumber = Number(maxCapacity);

        if (!Number.isNaN(maxCapacityNumber)) {
          filter.capacity.$lte = maxCapacityNumber;
        }
      }
    }

    // -----------------------------------------
    // AREA FILTERS
    // -----------------------------------------

    if (minArea || maxArea) {
      filter.area = {};

      if (minArea) {
        const minAreaNumber = Number(minArea);

        if (!Number.isNaN(minAreaNumber)) {
          filter.area.$gte = minAreaNumber;
        }
      }

      if (maxArea) {
        const maxAreaNumber = Number(maxArea);

        if (!Number.isNaN(maxAreaNumber)) {
          filter.area.$lte = maxAreaNumber;
        }
      }
    }

    // -----------------------------------------
    // MAXIMUM MONTHLY PRICE
    // -----------------------------------------

    if (maxPrice) {
      const maxPriceNumber = Number(maxPrice);

      if (!Number.isNaN(maxPriceNumber)) {
        filter["pricing.monthly"] = {
          $lte: maxPriceNumber,
        };
      }
    }

    // -----------------------------------------
    // AVAILABILITY
    // -----------------------------------------

    if (availability) {
      filter.availability = availability;
    }

    // -----------------------------------------
    // AMENITIES
    // -----------------------------------------

    if (amenities) {
      const amenityList = amenities
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      if (amenityList.length > 0) {
        filter.amenities = {
          $all: amenityList,
        };
      }
    }

    // -----------------------------------------
    // SEARCH
    // -----------------------------------------

    if (search) {
      const searchText = search.trim();

      if (searchText) {
        filter.$or = [
          {
            name: {
              $regex: searchText,
              $options: "i",
            },
          },
          {
            description: {
              $regex: searchText,
              $options: "i",
            },
          },
          {
            "location.city": {
              $regex: searchText,
              $options: "i",
            },
          },
          {
            "location.state": {
              $regex: searchText,
              $options: "i",
            },
          },
        ];
      }
    }

    // -----------------------------------------
    // FETCH WORKSPACES
    // -----------------------------------------

    const workspaces = await Workspace.find(filter)
      .populate("owner", "name email phone")
      .sort({
        createdAt: -1,
      });

    await recordSearch(req);

    res.status(200).json({
      count: workspaces.length,
      filters: {
        city: city || null,
        state: state || null,
        workspaceType: workspaceType || null,
        capacity: capacity || null,
        minCapacity: minCapacity || null,
        maxCapacity: maxCapacity || null,
        minArea: minArea || null,
        maxArea: maxArea || null,
        maxPrice: maxPrice || null,
        availability: availability || null,
        amenities: amenities || null,
        search: search || null,
      },
      workspaces,
    });
  } catch (error) {
    console.error("Get workspaces error:", error);

    res.status(500).json({
      message: "Server error while fetching workspaces",
    });
  }
};

// =========================================
// GET SINGLE WORKSPACE
// PUBLIC
// =========================================

const getWorkspaceById = async (req, res) => {
  try {
    const workspace = await Workspace.findOne({
      _id: req.params.id,
      isActive: true,
      verificationStatus: "APPROVED",
    }).populate("owner", "name email phone");

    if (!workspace) {
      return res.status(404).json({
        message: "Workspace not found",
      });
    }

    res.status(200).json({
      workspace,
    });
  } catch (error) {
    console.error("Get workspace error:", error);

    res.status(500).json({
      message: "Server error while fetching workspace",
    });
  }
};

// =========================================
// GET OWNER'S WORKSPACES
// SPACE OWNER ONLY
// =========================================

const getOwnerWorkspaces = async (req, res) => {
  try {
    const workspaces = await Workspace.find({
      owner: req.user.userId,
    }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      count: workspaces.length,
      workspaces,
    });
  } catch (error) {
    console.error("Get owner workspaces error:", error);

    res.status(500).json({
      message: "Server error while fetching your workspaces",
    });
  }
};

// =========================================
// UPDATE WORKSPACE
// SPACE OWNER ONLY
// OWNER CAN UPDATE ONLY THEIR OWN WORKSPACE
// =========================================

const updateWorkspace = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      name,
      description,
      workspaceType,
      capacity,
      area,
      location,
      pricing,
      amenities,
      images,
      availability,
    } = req.body;

    if (images !== undefined && (!Array.isArray(images) || images.length > MAX_WORKSPACE_IMAGES)) {
      return res.status(400).json({ message: `Workspace images must be a list of no more than ${MAX_WORKSPACE_IMAGES} photos.` });
    }

    // -----------------------------------------
    // FIND WORKSPACE
    // -----------------------------------------

    const workspace = await Workspace.findById(id);

    if (!workspace) {
      return res.status(404).json({
        message: "Workspace not found.",
      });
    }

    // -----------------------------------------
    // OWNERSHIP CHECK
    // -----------------------------------------

    if (workspace.owner.toString() !== req.user.userId) {
      return res.status(403).json({
        message:
          "Access denied. You can update only your own workspace.",
      });
    }

    // -----------------------------------------
    // VALIDATION
    // -----------------------------------------

    if (
      !name ||
      !description ||
      !workspaceType ||
      !capacity ||
      !area ||
      !location?.address ||
      !location?.city ||
      !location?.state
    ) {
      return res.status(400).json({
        message:
          "Name, description, workspace type, capacity, area and location are required.",
      });
    }

    if (Number(capacity) < 1) {
      return res.status(400).json({
        message: "Capacity must be at least 1.",
      });
    }

    if (Number(area) < 1) {
      return res.status(400).json({
        message: "Area must be at least 1 sq.ft.",
      });
    }

    // -----------------------------------------
    // UPDATE WORKSPACE
    // -----------------------------------------

    workspace.name = name;
    workspace.description = description;
    workspace.workspaceType = workspaceType;
    workspace.capacity = Number(capacity);
    workspace.area = Number(area);

    workspace.location = location;
    workspace.pricing = pricing || {};
    workspace.amenities = amenities || [];
    workspace.images = images || [];
    workspace.availability =
      availability || "AVAILABLE";

    // -----------------------------------------
    // IMPORTANT:
    // EDITED WORKSPACE GOES BACK FOR APPROVAL
    // -----------------------------------------

    workspace.verificationStatus = "PENDING";

    await workspace.save();

    // -----------------------------------------
    // RESPONSE
    // -----------------------------------------

    return res.status(200).json({
      message:
        "Workspace updated successfully and submitted for approval.",
      workspace,
    });
  } catch (error) {
    console.error(
      "Update workspace error:",
      error
    );

    return res.status(500).json({
      message:
        "Server error while updating workspace.",
    });
  }
};

// =========================================
// UPDATE WORKSPACE STATUS
// SPACE OWNER ONLY
// OWNER CAN ACTIVATE / DEACTIVATE OWN WORKSPACE
// =========================================

const updateWorkspaceStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    // -----------------------------------------
    // VALIDATION
    // -----------------------------------------

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        message: "isActive must be true or false.",
      });
    }

    // -----------------------------------------
    // FIND WORKSPACE
    // -----------------------------------------

    const workspace = await Workspace.findById(id);

    if (!workspace) {
      return res.status(404).json({
        message: "Workspace not found.",
      });
    }

    // -----------------------------------------
    // OWNERSHIP CHECK
    // -----------------------------------------

    if (workspace.owner.toString() !== req.user.userId) {
      return res.status(403).json({
        message:
          "Access denied. You can change the status only of your own workspace.",
      });
    }

    // -----------------------------------------
    // UPDATE STATUS
    // -----------------------------------------

    workspace.isActive = isActive;

    await workspace.save();

    // -----------------------------------------
    // RESPONSE
    // -----------------------------------------

    return res.status(200).json({
      message: isActive
        ? "Workspace activated successfully."
        : "Workspace deactivated successfully.",
      workspace,
    });
  } catch (error) {
    console.error(
      "Update workspace status error:",
      error
    );

    return res.status(500).json({
      message:
        "Server error while updating workspace status.",
    });
  }
};

// =====================================================
// SMART WORKSPACE MATCHING
// =====================================================

const getSmartMatches = async (req, res) => {
  try {
    const {
      city,
      teamSize,
      maxBudget,
      minArea,
      workspaceType,
      amenities,
    } = req.body;

    // -----------------------------------------
    // GET APPROVED WORKSPACES
    // -----------------------------------------

    const workspaces = await Workspace.find({
      isActive: true,
      verificationStatus: "APPROVED",
    })
      .populate("owner", "name email phone")
      .sort({
        createdAt: -1,
      });

    // -----------------------------------------
    // NORMALIZE AMENITIES
    // -----------------------------------------

    let selectedAmenities = [];

    if (Array.isArray(amenities)) {
      selectedAmenities = amenities;
    } else if (
      typeof amenities === "string" &&
      amenities.trim()
    ) {
      selectedAmenities = amenities
        .split(",")
        .map((amenity) => amenity.trim())
        .filter(Boolean);
    }

    // -----------------------------------------
    // USER PREFERENCES
    // -----------------------------------------

    const preferences = {
      city,
      teamSize,
      maxBudget,
      minArea,
      workspaceType,
      amenities: selectedAmenities,
    };

    // -----------------------------------------
    // CALCULATE MATCH SCORE
    // -----------------------------------------

    const matchedWorkspaces = workspaces.map(
      (workspace) => {
        const matchScore = calculateWorkspaceMatch(
          workspace,
          preferences
        );

        return {
          ...workspace.toObject(),
          matchScore,
        };
      }
    );

    // -----------------------------------------
    // SORT BY BEST MATCH
    // -----------------------------------------

    matchedWorkspaces.sort(
      (a, b) => b.matchScore - a.matchScore
    );
    await recordSearch(req, matchedWorkspaces.length ? {
      matchScore: matchedWorkspaces.reduce((total, workspace) => total + workspace.matchScore, 0) / matchedWorkspaces.length,
    } : {});

    // -----------------------------------------
    // RESPONSE
    // -----------------------------------------

    return res.status(200).json({
      message:
        "Smart workspace matches generated successfully.",
      preferences,
      count: matchedWorkspaces.length,
      workspaces: matchedWorkspaces,
    });
  } catch (error) {
    console.error(
      "Smart matching error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to generate smart workspace matches.",
      error: error.message,
    });
  }
};

// =========================================
// EXPORT CONTROLLERS
// =========================================

module.exports = {
  createWorkspace,
  getWorkspaces,
  getWorkspaceById,
  getOwnerWorkspaces,
  updateWorkspace,
  updateWorkspaceStatus,
  getSmartMatches,
};
