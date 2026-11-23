const { pool } = require('../data/dbConnection');
const nodemailer = require("nodemailer");

// Sending email the admin on reservation made
const transporter = nodemailer.createTransport({
  host: process.env.hostmail,
  port: process.env.port,
  secure: false, // Use true for port 465, false for port 587
  auth: {
    user: process.env.userGmail,
    pass: process.env.userPass
  },
});

// Sanitizing use inputs
function timeValidator(time){

    const regexTime = /^(0?[1-9]|1[0-2]):[0-5][0-9] (AM|PM)$/;

    if(time.length === 0 && typeof(time) === 'string'){
        return false;
    } if(regexTime.test(time) === true){
        return true;
    } else{
        return false;
    }
}

// Getting The reservation Data for a single user
async function reservationData(req, res) {
    try {
        res.render('reservation/reservation', { rows: [] });

  
    } catch (error) {
        console.log('Error in getting Reservation Data: ', error);        
    }
}


// Making reservation for a single user
async function reservation(req, res){
    try{
        // Getting inputs from the user
        const time = req.body.time;
        if(!timeValidator(time)){
            return res.render('reservation/reservation', { error:'Invalid Time Input'})
        }

        const name = (req.body.name || '').trim();
        const phone = (req.body.phone || '').trim();
        if(name.length === 0 || name.length > 55 || !/^[0-9+\-\s]{7,15}$/.test(phone)){
            return res.render('reservation/reservation', { error:'Please enter a valid name and phone number'});
        }

        const date = req.body.date;
        const people = req.body.people;

        // Inserts data into the reservation database
        await pool.query('INSERT INTO reservation (time, date, people, guest_name, guest_phone) VALUES ($1, $2, $3, $4, $5)', [ time, date, people, name, phone ]);

        // Sending a reservation message to the admin via gmail
        // Not awaited, so a failed email can't freeze the customer's page
        transporter.sendMail({
            from: "Restaurant Costumer",
            to: "jl6892139@gmail.com",
            subject: "Reservation",
            text: `Reservation Requested by ${name}
                Name: ${name}
                Phone: ${phone}
                Time: ${time}
                Date: ${date}
                People: ${people}`
        }).catch((err) => console.log('Reservation email failed: ', err.message));

        req.flash('reservationMade', 'Reservation received! We will call you to confirm.');
        

        res.redirect('/');

    } catch(error){
        console.log('Error in making reservation with POST request: ', error);
        res.render('reservation/reservation', { error: 'Something went wrong. Please try again.' });
    }
};

// Admin: one page with pending and confirmed upcoming reservations
async function adminReservation(req, res) {
    try {
        const { rows } = await pool.query(`
            SELECT r.reservation_id, r.date, r.time, r.people, r.confirmation,
                   r.guest_phone AS phone,
                   COALESCE(r.guest_name, u.username) AS username
            FROM reservation r
            LEFT JOIN users u ON u.user_id = r.user_id
            WHERE r.date >= CURRENT_DATE
            ORDER BY r.date, to_timestamp(r.time, 'HH12:MI AM')::time`);

        const pending = rows.filter((r) => !r.confirmation);
        const confirmed = rows.filter((r) => r.confirmation);

        res.render('reservation/allReservation', { pending, confirmed });

    } catch (error) {
        console.log('Error in the Admin Reservation Page: ', error);
        res.status(500).send('Something went wrong.');
    }
}

// Confirm reservation request for admin
async function confirmReservation(req, res) {
    try {
        await pool.query('UPDATE reservation SET confirmation = TRUE WHERE reservation_id = $1', [req.body.reservation_id]);
        req.flash('confirmReservation', 'Reservation Confirmed');
        res.redirect('/all-reservation');

    } catch (error) {
        console.log('Error in Confirm Reservation ', error);
        res.status(500).send('Something went wrong.');
    }
}

// Cancel reservation request for admin
async function cancelReservation(req, res) {
    try {
        await pool.query('DELETE FROM reservation WHERE reservation_id = $1', [req.body.reservation_id]);
        req.flash('cancelReservation', 'Cancel Successful');
        res.redirect('/all-reservation');

    } catch (error) {
        console.log('Error in Cancel Reservation ', error);
        res.status(500).send('Something went wrong.');
    }
}

module.exports = { reservation, reservationData, adminReservation, confirmReservation, cancelReservation };