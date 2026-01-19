import { getIO } from '../config/socket.js';


export const notifyUser = (userId, event, data) => {
  try {
    const io = getIO();
    // Notify specific user
    io.to(userId.toString()).emit(event, data);
  } catch (error) {
    console.error('Socket notification failed:', error.message);
  }
};

export const notifyAdmins = (event, data) => {
  try {
    const io = getIO();
    // Notify all admins
    io.to('admins').emit(event, data);
  } catch (error) {
    console.error('Socket notification failed:', error.message);
  }
};
