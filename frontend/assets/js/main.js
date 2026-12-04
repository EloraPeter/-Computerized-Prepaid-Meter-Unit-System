const API_BASE = window.SMARTMETER_API_BASE || 'http://localhost:5000';
const IS_STATIC_PREVIEW = window.location.hostname.endsWith('.github.io');
const STATIC_PREVIEW_MESSAGE = 'This is a static GitHub Pages preview. Account, balance, transaction, and recharge actions need the separately hosted API; no payment is processed here.';

if (IS_STATIC_PREVIEW) {
    document.addEventListener('DOMContentLoaded', () => {
        const notice = document.createElement('p');
        notice.setAttribute('role', 'status');
        notice.textContent = STATIC_PREVIEW_MESSAGE;
        notice.style.cssText = 'margin:0;padding:12px 20px;background:#fff4cc;color:#573b00;text-align:center;font:500 14px/1.5 system-ui,sans-serif';
        document.body.prepend(notice);
    });
}


// Handle signup
async function handleSignup(event) {
    event.preventDefault();
    if (IS_STATIC_PREVIEW) return alert(STATIC_PREVIEW_MESSAGE);
    const firstName = document.getElementById('firstName').value;
    const lastName = document.getElementById('lastName').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
        const response = await fetch(`${API_BASE}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ first_name: firstName, last_name: lastName, email, password }),
        });

        const data = await response.json();
        if (response.ok) {
            alert('Signup successful. You can now log in.');
            window.location.href = 'login.html';
        } else {
            alert(data.message || 'Error signing up.');
        }
    } catch (error) {
        console.error('Error during signup:', error);
    }
}

// Handle login
async function handleLogin(event) {
    event.preventDefault();
    if (IS_STATIC_PREVIEW) return alert(STATIC_PREVIEW_MESSAGE);
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        });

        const data = await response.json();
        if (response.ok) {
            localStorage.setItem('token', data.token);
            alert('Login successful.');
            window.location.href = 'dashboard.html';
        } else {
            alert(data.message || 'Error logging in.');
        }
    } catch (error) {
        console.error('Error during login:', error);
    }
}

// Attach event listeners
if (document.getElementById('signupForm')) {
    document.getElementById('signupForm').addEventListener('submit', handleSignup);
}
if (document.getElementById('loginForm')) {
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
}



// Fetch user balance
async function fetchBalance() {
    if (IS_STATIC_PREVIEW) {
        document.getElementById('kwh-balance').textContent = 'API setup required';
        return;
    }
    const token = localStorage.getItem("token");

    try {
        const response = await fetch(`${API_BASE}/dashboard/balance`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        // document.getElementById('kwh-balance').textContent = data.kwh_balance.toFixed(2);
        if (data && typeof data.kwh_balance === 'number') {
            document.getElementById('kwh-balance').textContent = `${data.kwh_balance.toFixed(2)}`;
        } else {
            console.error('Invalid or missing balance:', data);
            document.getElementById('kwh-balance').textContent = 'Error fetching balance.';
        }

    } catch (error) {
        console.error('Error fetching balance:', error);
    }
}

// Fetch transaction history
async function fetchTransactions() {
    if (IS_STATIC_PREVIEW) {
        const transactionList = document.getElementById('transaction-list');
        transactionList.innerHTML = '<tr><td colspan="4">Transaction history appears after an API is configured.</td></tr>';
        return;
    }
    const token = localStorage.getItem("token");
    try {
        const response = await fetch(`${API_BASE}/transactions/history`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        const data = await response.json();
        const transactionList = document.getElementById('transaction-list');
        transactionList.innerHTML = '';
        data.forEach((transaction) => {
            const row = document.createElement('tr');
            row.innerHTML = `
        <td>${transaction.amount.toFixed(2)}</td>
        <td>${transaction.kwh.toFixed(2)}</td>
        <td>${transaction.payment_method}</td>
        <td>${new Date(transaction.created_at).toLocaleString()}</td>
      `;
            transactionList.appendChild(row);
        });
    } catch (error) {
        console.error('Error fetching transactions:', error);
    }
}


//rechargeAccount
async function rechargeAccount(event) {
    event.preventDefault();
    if (IS_STATIC_PREVIEW) return alert(STATIC_PREVIEW_MESSAGE);

    const token = localStorage.getItem('token');
    console.log("Token:", token); // Debug token
    if (!token) {
        alert("You must be logged in to recharge.");
        window.location.href = "login.html";
        return;
    }

    const amount = document.getElementById('amount').value;
    const paymentMethod = document.getElementById('paymentMethod').value;

    console.log("Amount:", amount); // Debug amount
    console.log("Payment Method:", paymentMethod); // Debug payment method

    if (!amount || !paymentMethod) {
        alert("Please fill in all the required fields.");
        return;
    }

    console.log("Request Body:", { amount, payment_method: paymentMethod }); // Debug request body

    try {
        const response = await fetch(`${API_BASE}/recharge/recharge`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ amount, payment_method: paymentMethod }),
        });

        console.log("Response Status:", response.status); // Debug response status
        console.log("Response OK:", response.ok); // Debug response ok status

        if (!response.ok) {
            const data = await response.json();
            alert(data.message || 'Recharge failed. Please try again.');
            return;
        }

        const data = await response.json();
        console.log("Response Data:", data); // Debug response data

        alert(`Recharge successful! ${data.kwh || 0} kWh added.`);
        window.location.href = 'dashboard.html';
    } catch (error) {
        console.error("Error Details:", error); // Debug error details
        alert("An error occurred while processing your request. Please try again.");
    }
}


// Event listeners
if (document.getElementById('rechargeForm')) {
    document.getElementById('rechargeForm').addEventListener('submit', rechargeAccount);
}
if (document.getElementById('transaction-list')) {
    fetchTransactions();
}
if (document.getElementById('kwh-balance')) {
    fetchBalance();
}

const logoutButton = document.getElementById("logout-btn");
if (logoutButton) {
    logoutButton.addEventListener("click", () => {
        localStorage.removeItem("token");
        window.location.href = "index.html";
    });
}
