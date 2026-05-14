import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import companiesRouter from "./companies";
import categoriesRouter from "./categories";
import productsRouter from "./products";
import ordersRouter from "./orders";
import rfqsRouter from "./rfqs";
import quotesRouter from "./quotes";
import invoicesRouter from "./invoices";
import shipmentsRouter from "./shipments";
import messagesRouter from "./messages";
import analyticsRouter from "./analytics";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(companiesRouter);
router.use(categoriesRouter);
router.use(productsRouter);
router.use(ordersRouter);
router.use(rfqsRouter);
router.use(quotesRouter);
router.use(invoicesRouter);
router.use(shipmentsRouter);
router.use(messagesRouter);
router.use(analyticsRouter);

export default router;
