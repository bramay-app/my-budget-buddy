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
        //
        var autocompleteData = ref({
            dExpenseItems: [],
            mExpenseItems: [],
            })
        var DXDate = ref(date.value)
        var activeTab = ref('dashboard')
        var drawerTab = ref('add daily expense')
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
            fixedMExpenses: [
                // {
                //     expense: 'mobile recharges',
                //     amount: '250',
                //     paymentMode: 'card',
                //     paid: ''
                // },
                // {
                //     expense: 'mutual funds sip',
                //     amount: '2000',
                //     paymentMode: 'upi',
                //     paid: ''
                // }
            ]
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

        return {
            units,paymentModes,activeTab,drawerTab,date,expenseTotals,
            dExpenseData,dExpenses,DXDate,autocompleteData,mExpenseData,mExpenses,
            //functions
            route,openDrawer,addDexpense,changeDateDtab,addMexpense,dateNum
            //
        }
    }
}).component('autocomplete-input', AutocompleteInput).mount('#app')