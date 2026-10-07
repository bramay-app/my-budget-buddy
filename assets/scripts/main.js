const { createApp, ref, onMounted } = Vue

createApp({
    setup() {
        // declared value
        var drawerPanel = null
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
        //
        var activeTab = ref('dashboard')
        var drawerTab = ref('add daily expense')
        const dExpenseData = ref({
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

        onMounted(() => {
            const el = document.getElementById('drawer')
            drawerPanel = bootstrap.Offcanvas.getOrCreateInstance(el)
        })
        function openPanel()  { drawerPanel.show() }
        function closePanel() { drawerPanel.hide() }

        function route(path) {
            activeTab.value = path;
            console.log(activeTab);
            
        }

        function openDrawer(tab) {
            openPanel();
            drawerTab.value = tab;
            let el = document.getElementById('offcanvasRight');
            console.log(drawerTab);
        }

        return {
            units,paymentModes,activeTab,drawerTab,date,
            dExpenseData,dExpenses,
            //functions
            route,openDrawer
            //
        }
    }
}).mount('#app')