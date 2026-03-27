const socketIo = require('socket.io');

module.exports = {
  init: (server) => {
    const io = socketIo(server, { cors: { origin: '*' } });
    
    // In-memory store for active bookings and drivers
    const activeBookings = new Map();
    const onlineDrivers = new Map();

    io.on('connection', (socket) => {
      console.log('Client connected:', socket.id);
      
      // Driver comes online
      socket.on('driver:online', (data) => {
        onlineDrivers.set(socket.id, {
          driverId: data.driverId,
          truck: data.truckType,
          socketId: socket.id,
          location: data.location,
          isAvailable: true
        });
        console.log(`Driver online: ${data.driverId} with truck ${data.truckType}`);
      });

      // Customer creates a booking
      socket.on('customer:createBooking', (bookingData) => {
        const bookingId = `VED-${Math.floor(Math.random() * 1000000)}`;
        const booking = {
          id: bookingId,
          ...bookingData,
          status: 'REQUESTED',
          customerId: socket.id
        };
        
        activeBookings.set(bookingId, booking);
        console.log('New booking created:', bookingId);

        // Notify customer that booking is created and searching for driver
        socket.emit('customer:bookingCreated', booking);

        // Find available drivers with matching truck type (Simulation of nearby within 10km)
        let requestSent = false;
        onlineDrivers.forEach((driver) => {
          if (driver.isAvailable && (!booking.vehicle || driver.truck === booking.vehicle)) {
            io.to(driver.socketId).emit('driver:newBookingRequest', booking);
            requestSent = true;
          }
        });

        if (!requestSent) {
          // Fallback if no specific drivers exist online right now, just broadcast to ALL drivers
          socket.broadcast.emit('driver:newBookingRequest', booking);
        }

        // Send to admin panel
        io.emit('admin:bookingUpdate', booking);
      });

      // Driver accepts booking
      socket.on('driver:acceptBooking', (data) => {
        const booking = activeBookings.get(data.bookingId);
        if (booking && booking.status === 'REQUESTED') {
          // Assign driver to booking
          booking.status = 'DRIVER_ASSIGNED';
          booking.driverId = data.driverId;
          booking.truckAssigned = data.truck;
          
          activeBookings.set(booking.id, booking);
          
          // Mark driver as busy
          const driver = onlineDrivers.get(socket.id);
          if (driver) driver.isAvailable = false;

          // Notify everyone involved
          io.to(booking.customerId).emit('customer:driverAccepted', booking);
          socket.emit('driver:bookingAssigned', booking);
          io.emit('admin:bookingUpdate', booking); // Update admin panel
        } else {
          socket.emit('driver:bookingFailed', { error: 'Booking already taken or canceled' });
        }
      });

      // Driver starts trip
      socket.on('driver:startTrip', (bookingId) => {
        const booking = activeBookings.get(bookingId);
        if (booking) {
          booking.status = 'IN_TRANSIT';
          activeBookings.set(bookingId, booking);
          
          io.to(booking.customerId).emit('customer:tripStatus', booking);
          io.emit('admin:bookingUpdate', booking);
        }
      });

      // Driver completes delivery
      socket.on('driver:completeDelivery', (bookingId) => {
        const booking = activeBookings.get(bookingId);
        if (booking) {
          booking.status = 'DELIVERED';
          activeBookings.set(bookingId, booking);
          
          // Make driver available again
          const driver = onlineDrivers.get(socket.id);
          if (driver) driver.isAvailable = true;

          io.to(booking.customerId).emit('customer:tripStatus', booking);
          io.emit('admin:bookingUpdate', booking);
        }
      });

      // Customer completes payment
      socket.on('customer:paymentComplete', (bookingId) => {
        const booking = activeBookings.get(bookingId);
        if (booking) {
          booking.status = 'PAID';
          activeBookings.set(bookingId, booking);
          
          io.emit('admin:bookingUpdate', booking);
          // Optional: Notify driver that payment received
          onlineDrivers.forEach(d => {
            if (d.driverId === booking.driverId) {
              io.to(d.socketId).emit('driver:paymentReceived', booking);
            }
          });
        }
      });

      socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
        onlineDrivers.delete(socket.id);
      });
    });
    
    return io;
  }
};
