const appointmentEvents = require('../events/appointmentEvents');

appointmentEvents.on('appointment-booked', async (details) => {
  const stamp = () => new Date().toISOString();
  try {
    console.log(`[REMINDER] start ${stamp()} ${details.appointmentNo} ${details.doctorName} ${details.date} ${details.timeSlot}`);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    console.log(`[REMINDER] done ${stamp()} ${details.appointmentNo}`);
  } catch (error) {
    console.error(`[REMINDER] failed ${stamp()} ${error.message}`);
  }
});
