document.addEventListener('DOMContentLoaded', () => {
    const monthYearDisplay = document.getElementById('month-year-display');
    const daysContainer = document.getElementById('days-container');
    const dayCardTemplate = document.getElementById('day-card-template');
    const totalAmountDisplay = document.getElementById('total-amount');
    const categoryBreakdownContainer = document.getElementById('category-breakdown');

    // Modal elements
    const modal = document.getElementById('expense-modal');
    const closeModalBtn = document.querySelector('.close-modal');
    const expenseForm = document.getElementById('expense-form');
    const modalDateTitle = document.getElementById('modal-date-title');
    const expenseDescInput = document.getElementById('expense-description');
    const expenseAmountInput = document.getElementById('expense-amount');
    const expenseCategoryInput = document.getElementById('expense-category');

    let currentDate = new Date();
    let selectedDate = null;
    let expenses = {}; // Format: { "YYYY-MM-DD": [ { desc: "Lunch", amount: 15.50, category: "Food" } ] }

    // Tag Colors (for visualization)
    const categoryColors = {
        'Food': '#F6E05E',
        'Rent': '#F56565',
        'Electricity': '#4299E1',
        'Internet': '#9F7AEA',
        'Grocery': '#48BB78',
        'Others': '#A0AEC0'
    };

    // Initialize App
    loadData();
    renderCalendar();
    updateTotal();

    function loadData() {
        const storedExpenses = localStorage.getItem('monthlyExpenses');
        if (storedExpenses) {
            expenses = JSON.parse(storedExpenses);
        }
    }

    function saveData() {
        localStorage.setItem('monthlyExpenses', JSON.stringify(expenses));
    }

    function renderCalendar() {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();

        // Update Header
        const monthName = currentDate.toLocaleString('default', { month: 'long' });
        monthYearDisplay.textContent = `${monthName} ${year}`;

        // Clear previous days
        daysContainer.innerHTML = '';

        // Get number of days in the month
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        for (let i = 1; i <= daysInMonth; i++) {
            const date = new Date(year, month, i);
            const dateString = formatDate(date);
            const dayName = date.toLocaleString('default', { weekday: 'short' });

            const dayCard = dayCardTemplate.content.cloneNode(true);
            const cardElement = dayCard.querySelector('.day-card');

            // Set Day Info
            dayCard.querySelector('.day-number').textContent = i;
            dayCard.querySelector('.day-name').textContent = dayName;

            // Render Expenses for this day
            const dayExpensesList = dayCard.querySelector('.expenses-list');
            const dayTotalElement = dayCard.querySelector('.day-total-amount');
            let dayTotal = 0;

            if (expenses[dateString]) {
                expenses[dateString].forEach(expense => {
                    // Backwards compatibility for old expenses without category
                    const category = expense.category || 'Others';

                    const li = document.createElement('li');
                    li.className = 'expense-item';
                    li.innerHTML = `
                        <div class="expense-info">
                            <span class="expense-category-tag" style="background-color: ${categoryColors[category]}40; color: ${categoryColors[category]}; border: 1px solid ${categoryColors[category]}">${category}</span>
                            <span class="expense-desc">${expense.desc}</span>
                        </div>
                        <span class="expense-amount">₹${parseFloat(expense.amount).toFixed(2)}</span>
                    `;
                    dayExpensesList.appendChild(li);
                    dayTotal += parseFloat(expense.amount);
                });
            }
            dayTotalElement.textContent = `₹${dayTotal.toFixed(2)}`;

            const addBtn = dayCard.querySelector('.add-expense-btn');
            addBtn.addEventListener('click', () => openModal(date));

            daysContainer.appendChild(dayCard);
        }
    }

    function openModal(date) {
        selectedDate = date;
        const formattedDate = date.toLocaleDateString('default', { month: 'short', day: 'numeric' });
        modalDateTitle.textContent = `Add Expense for ${formattedDate}`;
        expenseDescInput.value = '';
        expenseAmountInput.value = '';
        expenseCategoryInput.value = 'Food'; // Default
        modal.classList.remove('hidden');
        expenseDescInput.focus();
    }

    function closeModal() {
        modal.classList.add('hidden');
        selectedDate = null;
    }

    // Modal Events
    closeModalBtn.addEventListener('click', closeModal);
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    expenseForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!selectedDate) return;

        const desc = expenseDescInput.value;
        const amount = parseFloat(expenseAmountInput.value);
        const category = expenseCategoryInput.value;

        if (desc && amount > 0) {
            addExpense(selectedDate, desc, amount, category);
            closeModal();
        }
    });

    function addExpense(date, desc, amount, category) {
        const dateString = formatDate(date);

        if (!expenses[dateString]) {
            expenses[dateString] = [];
        }

        expenses[dateString].push({ desc, amount, category });

        saveData();
        renderCalendar();
        updateTotal();
    }

    function updateTotal() {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        let total = 0;
        let categoryTotals = {
            'Rent': 0, 'Food': 0, 'Electricity': 0,
            'Internet': 0, 'Grocery': 0, 'Others': 0
        };

        for (let i = 1; i <= daysInMonth; i++) {
            const date = new Date(year, month, i);
            const dateString = formatDate(date);

            if (expenses[dateString]) {
                expenses[dateString].forEach(exp => {
                    const amount = parseFloat(exp.amount);
                    total += amount;
                    const cat = exp.category || 'Others';
                    if (categoryTotals[cat] !== undefined) {
                        categoryTotals[cat] += amount;
                    } else {
                        categoryTotals['Others'] += amount; // Fallback
                    }
                });
            }
        }

        totalAmountDisplay.textContent = `₹${total.toFixed(2)}`;

        // Render Breakdown
        renderBreakdown(categoryTotals);
    }

    function renderBreakdown(totals) {
        categoryBreakdownContainer.innerHTML = '';

        for (const [category, amount] of Object.entries(totals)) {
            if (amount > 0) {
                const chip = document.createElement('div');
                chip.className = 'category-chip';
                chip.innerHTML = `
                    <span class="chip-color" style="background-color: ${categoryColors[category]}"></span>
                    <span class="chip-label">${category}:</span>
                    <span class="chip-amount">₹${amount.toFixed(2)}</span>
                `;
                categoryBreakdownContainer.appendChild(chip);
            }
        }
    }

    function formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
});
