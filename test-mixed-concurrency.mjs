const transactionUrl = "http://localhost:3000/transactions";
const transferUrl = "http://localhost:3000/transfers";

const createExpense = async () => {
    const response = await fetch(transactionUrl, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            account_id: 18,
            category_id: 9,
            type: "expense",
            amount: "70000.00",
            transaction_date: "2026-12-29T19:05:00.000Z",
            description: "Prueba gasto concurrencia mixta"
        })
    });

    return {
        operation: "Gasto",
        status: response.status,
        data: await response.json()
    };
};

const createTransfer = async () => {
    const response = await fetch(transferUrl, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            source_account_id: 18,
            destination_account_id: 17,
            amount: "70000.00",
            transfer_date: "2026-12-29T19:05:00.000Z",
            description: "Prueba transferencia concurrencia mixta"
        })
    });

    return {
        operation: "Transferencia",
        status: response.status,
        data: await response.json()
    };
};

const results = await Promise.all([
    createExpense(),
    createTransfer()
]);

console.log(JSON.stringify(results, null, 2));