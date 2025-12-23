import Course from "../models/course.model.js";
import CourseProgress from "../models/courseProgress.model.js";


export const getCourseProgress = async (req, res) => {
    try {
        const {courseId} = req.params;
        const userId = req.id;

        //step1 fetching user course progress
        let courseProgress = await CourseProgress.findOne({courseId, userId}).populate("courseId");

        const courseDetails = await Course.findById(courseId).populate("lectures");
        if(!courseDetails){
            return res.status(404).json({
                message: "Course not found"
            })
        }

        // step2 if no progress found return course details with empty progress
        if(!courseProgress){
            return res.status(200).json({
                data: {
                    courseDetails,
                    progress: [],
                    completed:false
                }
            })
        }


        //step 3 return the user course progress with course details

            return res.status(200).json({
                data: {
                    courseDetails,
                    progress: courseProgress.lectureProgress,
                    completed: courseProgress.completed
                }
            })

    } catch (error) {
        console.log(error)
    }
}


// export const updateLectureProgress = async (req, res) => {
//     try {
//         const {courseId, lectureId} = req.params;
//         const userId = req.id;

//         //fetch or create course progress
//          let courseProgress = await CourseProgress.findOne({courseId, userId});
//           if(!courseProgress){
//             // if no progress exist, create a new record
//             courseProgress = new CourseProgress({
//                 userId, 
//                 courseId,
//                 completed: false,
//                 lectureProgress: []
//             });
//         }

//         // find the lectureProgress in the courseProgress
//         const lectureIndex = courseProgress.lectureProgress.findIndex((lecture) => lecture.lectureId === lectureId)

//         if(lectureIndex !== -1){
//             courseProgress.lectureProgress[lectureIndex].viewed = true;
//         } else {
//             courseProgress.lectureProgress.push({
//                 lectureId,
//                 viewed: true
//             })
//         }

//         const lectureProgressLength = courseProgress.lectureProgress.filter((lectureProgress) => lectureProgress.viewed).length;

//         const course = await Course.findById(courseId);

//         if (course.lectures.length === lectureProgressLength) courseProgress.completed = true;

//         await courseProgress.save();

//         return res.status(200).json({
//             message: "Lecture progress updated successfully"
//         })

//     } catch (error) {
//         console.log(error)
//     }
// }

export const updateLectureProgress = async (req, res) => {
    try {
        const { courseId, lectureId } = req.params;
        const userId = req.id;

        let courseProgress = await CourseProgress.findOne({ courseId, userId });

        if (!courseProgress) {
            courseProgress = new CourseProgress({
                userId,
                courseId,
                completed: false,
                lectureProgress: []
            });
        }

        const lectureIndex = courseProgress.lectureProgress.findIndex(
            (lp) => lp.lectureId.toString() === lectureId
        );

        if (lectureIndex === -1) {
            courseProgress.lectureProgress.push({
                lectureId,
                viewed: true
            });
        } else {
            courseProgress.lectureProgress[lectureIndex].viewed = true;
        }

        // FIX: Get actual lecture count from populated course
        const course = await Course.findById(courseId).populate('lectures');
        
        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }

        const totalLectures = course.lectures.length;
        const completedLectures = courseProgress.lectureProgress.filter(lp => lp.viewed).length;

        // Auto-complete if all lectures viewed
        if (totalLectures > 0 && completedLectures === totalLectures) {
            courseProgress.completed = true;
        }

        await courseProgress.save();

        return res.status(200).json({
            message: "Lecture progress updated successfully",
            completed: courseProgress.completed // optional: send back status
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Server error" });
    }
};


export const markAsCompleted = async (req, res) => {
    try {
        const {courseId} = req.params;
        const userId = req.id;
        const courseProgress = await CourseProgress.findOne({courseId, userId});
        if(!courseProgress){
            return res.status(404).json({
                message: "Course progress not found "
            })
        }

        courseProgress.lectureProgress.map((lectureProgress) => lectureProgress.viewed = true);
        courseProgress.completed = true;

        await courseProgress.save();

        return res.status(200).json({
            message: "Course marked as completed."
        })
    } catch (error) {
        console.log(error)
    }
}



export const markAsInCompleted = async (req, res) => {
    try {
        const {courseId} = req.params;
        const userId = req.id;
        const courseProgress = await CourseProgress.findOne({courseId, userId});
        if(!courseProgress){
            return res.status(404).json({
                message: "Course progress not found "
            })
        }

        courseProgress.lectureProgress.map((lectureProgress) => lectureProgress.viewed = false);
        courseProgress.completed = false;

        await courseProgress.save();

        return res.status(200).json({
            message: "Course marked as incompleted."
        })
    } catch (error) {
        console.log(error)
    }
}