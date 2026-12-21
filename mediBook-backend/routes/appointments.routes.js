const express = require("express");
const mongoose = require("mongoose");
const Appointment = require("../models/appointment.model");
const {
  verifyToken,
  authorize,
} = require("../middleware/authorize.middleware");
const {
  createAppointment,
  getAllAvailability,
  getAllAppointment,
  putAppointment,
  putAppointmentStatus,
} = require("../controllers/appointments/appointment.controller");

const router = express.Router();

router.get("/availability", getAllAvailability);

router.post("/", verifyToken, authorize("patient"), createAppointment);

router.get("/", verifyToken, getAllAppointment);

router.patch("/:id/cancel", verifyToken, putAppointment);

router.patch(
  "/:id/status",
  verifyToken,
  authorize("admin"),
  putAppointmentStatus,
);

module.exports = router;
