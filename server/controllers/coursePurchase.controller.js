import  Stripe from 'stripe';
import Course from '../models/course.model.js'
import CoursePurchase from "../models/coursePurchase.model.js"
import Lecture from '../models/lecture.model.js';
import User from '../models/user.model.js';



const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const createCheckoutSession = async (req, res) => {
    try {
        const userId = req.id;
        const {courseId} = req.body;

        const course = await Course.findById(courseId);
        if(!course) {
            return res.status(404).json({
              success: false,
              message: 'Course not found'
        })
        };

        //create a new course purcahse record
        const newPurchase = new CoursePurchase({
            courseId,
            userId,
            amount:course.coursePrice,
            status: 'pending'
        });

        // create a stripe checkout session
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ["card"],
            line_items: [
                {
                    price_data:{
                        currency: "npr",
                        product_data: {
                            name: course.courseTitle,
                            images: [course.courseThumbnail],
                        },
                        unit_amount: course.coursePrice * 100,
                    },
                    quantity: 1,
                }
            ],
            mode:"payment",
            success_url: `http://localhost:5173/course-progress/${courseId}`,
            cancel_url: `http://localhost:5173/course-detail/${courseId}`,
            metadata: {
                courseId: courseId,
                userId: userId,
            },
            shipping_address_collection: {
                allowed_countries: ["NP"],
            },
        });

        if(!session.url) {
            return res.status(400).json({
                success: false,
                message: "Error while creating session"
            })
        }


        // save the purchase record
        newPurchase.paymentId = session.id;
        await newPurchase.save();

        return res.status(200).json({
            success: true,
            url: session.url      //return the stripe checkout Url
        });

    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: "Failed to checkout session",
            success: false
        })
    }
}


// export const stripeWebhook = async (req, res) => {
//     let event;

//     try {
//         const payloadString = JSON.stringify(req.body, null, 2);
//         const secret = process.env.WEBHOOK_ENDPOINT_SECRET;

//         const header = stripe.webhooks.generateTestHeaderString({
//             payload: payloadString,
//             secret
//         });

//       event = stripe.webhooks.constructEvent(payloadString, header, secret);
//     } catch (error) {
//       console.log(`⚠️  Webhook signature verification failed.`, error.message);
//       return res.status(400).send(`Webhook error: ${error.message}`);
//     }

//     //Handle the checkout session completed event
//    if(event.type === "checkout.session.completed"){
//        const session = event.data.object;
//     try {

//         const purchase = await CoursePurchase.findOne({
//             paymentId : session.id,
//         }).populate({ path: "courseId" });

//         if(!purchase) {
//              return res.status(404).json({
//                 success: false,
//                 message: "Purchase not found"
//             })
//         }

//         if(session.amount_total){
//             purchase.amount = session.amount_total / 100;
//         }
//         purchase.status = "completed";

//         // make all lectures visible by setting `isPreviewfree` to true
//         if(purchase.courseId && purchase.courseId.lectures.length > 0) {
//             await Lecture.updateMany(
//                 { _id: { $in: purchase.courseId.lectures} },
//                 { $set: { isPreviewFree: true} }
//             )
//         }
//         await purchase.save();

//         // update user's enrolled Courses
//         await User.findByIdAndUpdate(
//             purchase.userId,
//            { $addToSet: { enrolledCourses: purchase.courseId._id} },
//            { new: true }
//         );


//         //update course to add userId to enrolledstudents
//         await Course.findByIdAndUpdate(
//              purchase.courseId._id,
//            { $addToSet: { enrolledStudents: purchase.userId} },
//            { new: true }
//         );

//     } catch (error) {
//         console.error("Error handling event:", error);
//         return res.status(500).json({
//             message: "Internal Server Error"
//         })
//     }
// }
// res.status(200).send();
// };

export const stripeWebhook = async (req, res) => {
    const sig = req.headers["stripe-signature"];

    let event;
    try {
        event = stripe.webhooks.constructEvent(req.body, sig, process.env.WEBHOOK_ENDPOINT_SECRET);
    } catch (err) {
        console.log("Webhook signature verification failed:", err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    if (event.type === "checkout.session.completed") {
        const session = event.data.object;

        const purchase = await CoursePurchase.findOne({ paymentId: session.id }).populate("courseId");
        if (!purchase) return res.status(404).send("Not found");

        purchase.amount = session.amount_total / 100;
        purchase.status = "completed";
        await purchase.save();

        // Unlock lectures
        if (purchase.courseId?.lectures?.length > 0) {
            await Lecture.updateMany(
                { _id: { $in: purchase.courseId.lectures } },
                { $set: { isPreviewFree: true } }
            );
        }

        // Enroll user + add student to course
        await User.findByIdAndUpdate(purchase.userId, { $addToSet: { enrolledCourses: purchase.courseId._id } });
        await Course.findByIdAndUpdate(purchase.courseId._id, { $addToSet: { enrolledStudents: purchase.userId } });

        console.log("Payment SUCCESS → Purchase completed:", purchase._id);
    }

    res.status(200).send();
};


export const getCourseDetailWithPurchaseStatus = async (req, res) => {
    try {
        const {courseId} = req.params;
        const userId = req.id;

        const course = await Course.findById(courseId)
        .populate({path: "creator"})
        .populate({path: "lectures"});

        const purchased = await CoursePurchase.findOne({userId, courseId});
        if(!course){
            return res.status(404).json({
            message: "Course not found"
        })
        }

        return res.status(200).json({
            course, 
            purchased: purchased ? true : false
        })

        

    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: "Failed to get course detail with purchase status",
            success: false
        })
    }
}


export const getAllPurchasedCourse = async (req, res) => {
    try {
        const purchasedCourse = await CoursePurchase.find({status: "completed"}).populate("courseId");
        if(!purchasedCourse){
            return res.status(404).json({
                purchasedCourse: []
            })
        };

        return res.status(200).json({
           purchasedCourse
        })


    } catch (error) {
         console.log(error)
         return res.status(500).json({
            message: "Failed to get all purchased course.",
            success: false
        })
    }
}
