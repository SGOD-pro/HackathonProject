// adminController.js
import Teacher from "../models/teachers.js";
import ClassModel from "../models/class.js";

export const getAllTeachers = async (req, res) => {
    try {
        const teachers = await Teacher.aggregate([
            {
                $lookup: {
                    from: "classes",          // collection name in Mongo (lowercase plural)
                    localField: "_id",
                    foreignField: "teacherId",
                    as: "classesInfo"
                }
            },
            {
                $addFields: {
                    classNames: {
                        $map: {
                            input: "$classesInfo",
                            as: "cls",
                            in: "$$cls.name"
                        }
                    }
                }
            },
            {
                $project: {
                    id: "$_id",
                    name: 1,
                    email: 1,
                    subjects: {
                        $cond: {
                            if: { $isArray: "$subjects" },
                            then: { $reduce: { input: "$subjects", initialValue: "", in: { $concat: ["$$value", { $cond: [{ $eq: ["$$value", ""] }, "", ", "] }, "$$this"] } } },
                            else: "$subjects"
                        }
                    },
                    class: {
                        $cond: {
                            if: { $gt: [{ $size: "$classNames" }, 0] },
                            then: { $arrayElemAt: ["$classNames", 0] }, // first class name
                            else: "—"
                        }
                    }
                }
            }
        ]);
        res.json({ teachers });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
