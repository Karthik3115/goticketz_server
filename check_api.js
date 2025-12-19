import axios from 'axios';

async function testFlow() {
    const BASE_URL = 'https://goticketz-server.onrender.com/api';
    let cookie = '';
    let eventId = '';
    let ticketId = '';

    try {
        console.log('1. Login...');
        const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
            email: 'admin@goticketz.com',
            password: 'admin123'
        });
        cookie = loginRes.headers['set-cookie'][0];
        console.log('Login successful');

        console.log('2. Get Events...');
        const eventsRes = await axios.get(`${BASE_URL}/events`);
        if (eventsRes.data.length === 0) throw new Error('No events found');
        eventId = eventsRes.data[0]._id;
        console.log('First Event ID:', eventId);

        console.log('3. Book Ticket (Seats A1, A2)...');
        const bookRes = await axios.post(`${BASE_URL}/tickets/book`, {
            eventId: eventId,
            seatNumbers: ['A1', 'A2']
        }, {
            headers: { Cookie: cookie }
        });
        console.log('Booking successful:', bookRes.data);
        ticketId = bookRes.data.ticket._id;

        console.log('4. Verify Seats Booked...');
        const eventRes = await axios.get(`${BASE_URL}/events/${eventId}`);
        const seats = eventRes.data.seatLayout.filter(s => ['A1', 'A2'].includes(s.seatNumber));
        seats.forEach(s => console.log(`Seat ${s.seatNumber} status: ${s.status}`));

        console.log('5. Cancel Ticket...');
        const cancelRes = await axios.post(`${BASE_URL}/tickets/cancel/${ticketId}`, {}, {
            headers: { Cookie: cookie }
        });
        console.log('Cancellation successful:', cancelRes.data);

        console.log('6. Verify Seats Available...');
        const eventResAfter = await axios.get(`${BASE_URL}/events/${eventId}`);
        const seatsAfter = eventResAfter.data.seatLayout.filter(s => ['A1', 'A2'].includes(s.seatNumber));
        seatsAfter.forEach(s => console.log(`Seat ${s.seatNumber} status: ${s.status}`));

    } catch (error) {
        console.error('Test Failed:', error.response ? error.response.data : error.message);
    }
}

testFlow();
