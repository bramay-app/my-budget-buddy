const { createApp, ref, onMounted, computed } = Vue

createApp({
    setup() {
        // declared value
        var drawerPanel = null
        const config = ref({
            DB_NAME : 'my_budge_buddy'
        })
        const units = ref({
            l : 'liter',
            kg: 'kilogram',
            n : 'number'
        })
        const paymentModes = ref(['card','upi','cash'])
        const today = new Date();
        const year = today.getFullYear();   //(e.g., 2026)
        const monthName = today.toLocaleString('en-US', { month: 'long' }).toLowerCase();   //(e.g., "october")
        const day = String(today.getDate()).padStart(2, '0'); // (e.g., "08")
        const month = String(today.getMonth() + 1).padStart(2, '0'); // (e.g., "10")
        const fullDate = `${day}/${month}/${year}`;   //(e.g., "08/10/2026")
        const date = ref({
            day : day,
            monthName: monthName,
            month : month,
            year : year,
            fullDate : fullDate
        })
        const dateNum = (fullDate) => {
            const [d, m, y] = fullDate.split('/')
            return Number(y + m + d)
        }
        const daysInMonth = computed(() => {
            const { year, month } = DXDate.value
            return new Date(year, Number(month), 0).getDate()   // 28, 29, 30 or 31
        })
        //
        var autocompleteData = ref({
            dExpenseItems: [],
            mExpenseItems: [],
            mFixedExpenseItems: [],
        })
        var DXDate = ref(date.value)
        var activeTab = ref('dashboard')
        var drawerTab = ref('add daily expense')
        var drawerPageView = ref({
            monthlyExpenses: {
                expenseType: 'variable',
                edit: false,
                showAdd: false,
                manageFExp: false,
            }
        })
        var dExpenseData = ref({
            dTotalExpense: '',
            mTotalExpense: '',
            // 2026: {
            //     october:{
            //         '03/10/2026': [
            //             {
            //                 item: 'milk',
            //                 quantity: '1.5',
            //                 qUnit: 'l',
            //                 amount: '106',
            //                 paymentMode: 'upi'
            //             },
            //             {
            //                 item: 'biscut',
            //                 quantity: '2',
            //                 qUnit: 'n',
            //                 amount: '20',
            //                 paymentMode: 'cash'
            //             }
            //         ]
            //     }
            // }
        }) // year->month->date->Expenses
        const dExpenses = ref({
          item: '',
          quantity: '',
          qUnit: '',
          amount: '',
          paymentMode: ''
        })

        var mExpenseData = ref({
            yTotalExpense: '',
            mTotalExpense: '',
            fixedMExpensesKeyIndex: 1,
            fixedMExpenses: {
                // 1: {
                //         expense: 'mobile recharges',
                //         amount: '250',
                //         paymentMode: 'card',
                //         dueDay: ''
                //     },
                // 2: {
                //         expense: 'mutual funds sip',
                //         amount: '2000',
                //         paymentMode: 'upi',
                //         dueDay: ''
                //     }
            },
            paidFixedMExpenses: {
                // 2026: {
                //     october: {
                //         1: {
                //             expense: 'mobile recharges',
                //             amount: '250',
                //             paymentMode: 'card',
                //             paid: '20/10/2026'
                //         }
                //     }
                // }
            },
            // 2026: {
            //     october:[
            //         {
            //             expense: 'milk',
            //             amount: '106',
            //             paymentMode: 'upi',
            //             paid: ''
            //         },
            //         {
            //             expense: 'biscut',
            //             amount: '20',
            //             paymentMode: 'cash',
            //             paid: ''
            //         }
            //     ]
            // }
        }) // year->month->Expenses
        const mExpenses = ref({
          expense: '',
          amount: '',
          paymentMode: '',
          paid: ''
        })
        var mFixedExpense = ref({
          index: null,
          expense: '',
          amount: '',
          paymentMode: '',
          paid: '',
          dueDay: ''
        })

        const expenseTotals = computed(() => {
            const result = { all: 0, years: {} }
            for (const [year, months] of Object.entries(dExpenseData.value || {})) {
                if (typeof months !== 'object' || months === null) continue  // skip dTotalExpense, mTotalExpense
                const y = (result.years[year] = { total: 0, months: {} })
                for (const [monthName, days] of Object.entries(months)) {
                const m = (y.months[monthName] = { total: 0, days: {} })
                for (const [date, list] of Object.entries(days)) {
                    const d = (Array.isArray(list) ? list : []).reduce(
                    (sum, e) => sum + (Number(e.amount) || 0), 0
                    )
                    m.days[date] = d
                    m.total += d
                    y.total += d
                    result.all += d
                }
                }
            }
            return result
        })

        onMounted(() => {
            getData(config.value['DB_NAME'], '');
            const el = document.getElementById('drawer')
            drawerPanel = bootstrap.Offcanvas.getOrCreateInstance(el);

            console.log(mExpenseData.value);
        })
        function openPanel()  { drawerPanel.show() }
        function closePanel() { drawerPanel.hide() }

        function getData(dbName, dataDirctory) {
            let jsonData = localStorage.getItem(dbName);
            let data = jsonData ? JSON.parse(jsonData) : {};
            if (Object.keys(data).length > 0) {
                dExpenseData.value = data.d_expense_data;
                mExpenseData.value = data.m_expense_data;
                autocompleteData.value = data.autocomplete_data;
            }
        }
        function setData(dbName, dataDirctory) {
            let data = {
                d_expense_data : dExpenseData.value,
                m_expense_data : mExpenseData.value,
                autocomplete_data : autocompleteData.value,
            }
            localStorage.setItem(dbName, JSON.stringify(data));
        }

        function route(path) {
            activeTab.value = path;
        }
        function openDrawer(tab) {
            if (tab == 'add daily expense' || tab == 'monthly expenses') {
                DXDate.value = date.value;
            }
            openPanel();
            drawerTab.value = tab;
            let el = document.getElementById('offcanvasRight');
            console.log(drawerTab);
        }

        function formatDate(d) {
            const day = String(d.getDate()).padStart(2, '0')
            const month = String(d.getMonth() + 1).padStart(2, '0')
            const year = d.getFullYear()
            return {
                day: day,
                monthName: d.toLocaleString('en-US', { month: 'long' }).toLowerCase(),
                month: month,
                year: year,
                fullDate: `${day}/${month}/${year}`
            }
        }

        function addAutocompleteData(key, item) {
            const text = String(item ?? '').trim()
            if (!text) return
            const clean = text.charAt(0).toUpperCase() + text.slice(1).toLowerCase()
            autocompleteData.value ??= {}
            const list = (autocompleteData.value[key] ??= [])
            if (!list.includes(clean)) list.push(clean)
        }

        const dailyChart = computed(() => {
            const days = expenseTotals.value?.years?.[DXDate.value.year]?.months?.[DXDate.value.monthName]?.days || {}
            const sorted = Object.entries(days).sort((a, b) => parseInt(a[0]) - parseInt(b[0]))
            return {
                labels: sorted.map(([date]) => date.slice(0, 2)),
                data: sorted.map(([, amount]) => amount)
            }
        })

        function addDexpense() {
            let data = dExpenseData.value
            addAutocompleteData('dExpenseItems', dExpenses.value.item);
            data[DXDate.value.year] ??= {}
            data[DXDate.value.year][DXDate.value.monthName] ??= {}
            data[DXDate.value.year][DXDate.value.monthName][DXDate.value.fullDate] ??= []
            // push a copy so later edits to the form don't change the saved entry
            data[DXDate.value.year][DXDate.value.monthName][DXDate.value.fullDate].push({ ...dExpenses.value })
            // reset the form
            dExpenses.value = { item: '', quantity: '', qUnit: '', amount: '', paymentMode: '' };
            setData(config.value['DB_NAME'], '');
        }
        function changeDateDtab(tab, action) {
            console.log(tab, action);
            if (tab == 'add daily expense') {
                const [d, m, y] = DXDate.value.fullDate.split('/').map(Number);
                const newDate = new Date(y, m - 1, d);
                newDate.setDate(newDate.getDate() + (action === 'next' ? 1 : -1));
                DXDate.value = formatDate(newDate);
            } else if (tab == 'monthly expenses') {
                const [d, m, y] = DXDate.value.fullDate.split('/').map(Number);
                const step = action === 'next' ? 1 : -1;
                const newDate = new Date(y, m - 1 + step, 1);
                const lastDay = new Date(newDate.getFullYear(), newDate.getMonth() + 1, 0).getDate();
                newDate.setDate(Math.min(d, lastDay));
                DXDate.value = formatDate(newDate);
            }
        }
        function addMexpense() {
            let data = (mExpenseData.value ??= {yTotalExpense: '', mTotalExpense: '', fixedMExpenses: [] });
            addAutocompleteData('mExpenseItems', mExpenses.value.expense);
            mExpenses.value.paid = DXDate.value.fullDate;
            data[DXDate.value.year] ??= {}
            data[DXDate.value.year][DXDate.value.monthName] ??= []
            // push a copy so later edits to the form don't change the saved entry
            data[DXDate.value.year][DXDate.value.monthName].push({ ...mExpenses.value })
            // reset the form
            mExpenses.value = { expense: '', amount: '', paymentMode: '', paid: '' };
            setData(config.value['DB_NAME'], '');
        }
        function addMfixedExpense() {
            const data = (mExpenseData.value ??= {})
            data.fixedMExpenses ??= {};
            data.fixedMExpensesKeyIndex ??= Math.max(0, ...Object.keys(data.fixedMExpenses).map(Number));
            const { index, paid, ...item } = mFixedExpense.value;
            if (item.expense) {
                addAutocompleteData('mFixedExpenseItems', item.expense)
            }
            const editing = index != null && index !== '' && data.fixedMExpenses[index]
            if (editing) {
                data.fixedMExpenses[index] = { ...data.fixedMExpenses[index], ...item }
            } else {
                const key = ++data.fixedMExpensesKeyIndex;
                data.fixedMExpenses[key] = { ...item, from: `${DXDate.value.year}-${DXDate.value.month}` };
            }
            // reset the form
            mFixedExpense.value = { index: null, expense: '', amount: '', paymentMode: '', paid: '', dueDay: '' }
            setData(config.value['DB_NAME'], mExpenseData.value)
        }
        function showMexpenseType(type) {
            drawerPageView.value.monthlyExpenses.expenseType = type;
        }
        function manageFixMthExpenses(action) {
            if (action == 'manage') {
                drawerPageView.value.monthlyExpenses.manageFExp = true;
            }else if (action == 'save') {
                drawerPageView.value.monthlyExpenses.manageFExp = false;
                mFixedExpense.value = { index: null, expense: '', amount: '', paymentMode: '', paid: '', dueDay: ''};
            }
        }
        function editMFixdExpense(index, item) {
            console.log(index, item);
            mFixedExpense.value = item;
            mFixedExpense.value.index = index;
        }
        function deleteMFixdExpense(index) {
            const data = (mExpenseData.value ??= { fixedMExpenses: [] });
            data.fixedMExpenses = (data.fixedMExpenses || []).filter((_, i) => i !== index);
            console.log('after delete:', data.fixedMExpenses.length)
            setData(config.value['DB_NAME'], mExpenseData.value);
        }
        function toggleMfixedPaid(index, checked) {
            const data = mExpenseData.value
            const template = data?.fixedMExpenses?.[index]
            if (!template) return
            const { year, monthName, fullDate } = DXDate.value
            if (checked) {
                data.paidFixedMExpenses ??= {}
                data.paidFixedMExpenses[year] ??= {}
                data.paidFixedMExpenses[year][monthName] ??= {}
                // matches: 2026 -> october -> 1 -> { expense, amount, paymentMode, paid }
                data.paidFixedMExpenses[year][monthName][index] = {
                    expense: template.expense,
                    amount: template.amount,
                    paymentMode: template.paymentMode,
                    paid: fullDate
                }
            } else {
                const months = data.paidFixedMExpenses?.[year]
                if (months?.[monthName]) {
                    delete months[monthName][index]
                    if (!Object.keys(months[monthName]).length) delete months[monthName]
                    if (!Object.keys(months).length) delete data.paidFixedMExpenses[year]
                }
            }
            setData(config.value['DB_NAME'], data)
        }
        const monthlySummary = computed(() => {
            const { year, month, monthName } = DXDate.value || {}
            const data = mExpenseData.value || {}

            // safe converters: anything that isn't the expected type becomes an empty one
            const asObj = (v) => (v && typeof v === 'object' ? v : {})
            const asArr = (v) => (Array.isArray(v) ? v : [])

            const templates = asObj(data.fixedMExpenses)
            const paidMap = asObj(data.paidFixedMExpenses?.[year]?.[monthName])
            const variable = asArr(data[year]?.[monthName])

            const sum = (list) => list.reduce((acc, e) => acc + (Number(e?.amount) || 0), 0)

            // paid records of the selected month (saved snapshots)
            const paidList = Object.values(paidMap).filter(Boolean)

            // unpaid = templates active in this month that have no paid record
            const unpaidList = Object.entries(templates)
                .filter(([id, t]) => t && !paidMap[id] && (!t.from || t.from <= `${year}-${month}`))
                .map(([, t]) => t)

            const fixedPaid = sum(paidList)
            const fixedUnpaid = sum(unpaidList)
            const fixedTotal = fixedPaid + fixedUnpaid
            const variableTotal = sum(variable)
            const total = fixedTotal + variableTotal

            const pct = (part) => (total ? Math.round((part / total) * 1000) / 10 : 0)

            return {
                totalSpend: fixedPaid + variableTotal,
                fixedTotal,
                fixedPaid,
                fixedUnpaid,
                variableTotal,
                fixedPercent: pct(fixedTotal),
                variablePercent: pct(variableTotal),
                fixedCount: paidList.length + unpaidList.length,
                fixedPaidCount: paidList.length,
                fixedUnpaidCount: unpaidList.length,
                variableCount: variable.length
            }
        })
        const fixedRows = computed(() => {
            const { year, month, monthName } = DXDate.value || {}
            const d = mExpenseData.value || {}
            const templates = d.fixedMExpenses || {}
            const paidMap = d.paidFixedMExpenses?.[year]?.[monthName] || {}

            const unpaid = Object.entries(templates)
                .filter(([key, t]) => t && !paidMap[key] && (!t.from || t.from <= `${year}-${month}`))
                .map(([key, t]) => ({ key, ...t, paid: null, isPaid: false }))

            const paid = Object.entries(paidMap)
                .filter(([, p]) => p)
                .map(([key, p]) => ({ key, dueDay: templates[key]?.dueDay, ...p, isPaid: true }))

            return [...unpaid, ...paid]
        })

        // manage mode: every template, so you can edit or delete any of them
        const fixedManageRows = computed(() =>
            Object.entries(mExpenseData.value?.fixedMExpenses || {})
                .map(([key, t]) => ({ key, ...t }))
        )

        return {
        //-- Shared constants ---------------
            units,paymentModes,
        //-- UI state -----------------------
            activeTab,drawerTab,drawerPageView,
        //-- Date ---------------------------
            DXDate,date,daysInMonth,
            dateNum,changeDateDtab,
        //-- Daily expenses -----------------
            dExpenseData,dExpenses,dailyChart,
            addDexpense,
        //-- Monthly expenses ---------------
            mExpenseData,mExpenses,monthlySummary,
            addMexpense,showMexpenseType,manageFixMthExpenses,
        //-- Fixed monthly expenses ---------
            mFixedExpense,fixedRows,fixedManageRows,
            addMfixedExpense,editMFixdExpense,deleteMFixdExpense,toggleMfixedPaid,
        //-- Totals -------------------------
            expenseTotals,
        //-- Autocomplete -------------------
            autocompleteData,
        //-- Navigation ---------------------
            route,openDrawer
        }
    }
}).component('autocomplete-input', AutocompleteInput).component('chart-view', ChartView).mount('#app')