import express from 'express'
import isAuthenticated from '../middleware/isAuthenticated.js';
import { createCheckoutSession, getAllPurchasedCourse, getCourseDetailWithPurchaseStatus, stripeWebhook } from '../controllers/coursePurchase.controller.js';



const router = express.Router();

router.post("/checkout/create-checkout-session", isAuthenticated, createCheckoutSession)
router.post("/webhook", stripeWebhook);   
router.get("/course/:courseId/detail-with-status",isAuthenticated, getCourseDetailWithPurchaseStatus)

router.get("/", isAuthenticated, getAllPurchasedCourse)



export default router;