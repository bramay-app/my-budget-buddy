const { createApp, ref } = Vue

createApp({
    setup() {
        // declared value
        const units = ref({
            l : 'liter',
            kg: 'kilogram',
            n : 'number'
        })
        const paymentModes = ref(['card','upi','cash'])
        //
        var activeTab = ref('dashboard')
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

        function route(path) {
            activeTab.value = path;
            console.log(activeTab);
            
        }

        
        return {
            units,paymentModes,activeTab,
            dExpenseData,dExpenses,
            //functions
            route
            //
        }
    }
}).mount('#app')