// Shows local time in Bangladesh regardless of the visitor's timezone.
var clockFormat = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dhaka' });
function updateClock() {
    var el = document.getElementById('clock');
    if (!el) return;
    el.textContent = clockFormat.format(new Date()) + ' in Barishal, Bangladesh (GMT+6)';
}

updateClock();
setInterval(updateClock, 30000);
