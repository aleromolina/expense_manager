const baseUrl = "http://localhost:3000";

const updateTransaction = async () => {
    const response = await fetch(`${baseUrl}/transactions/8`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            amount: "70000.00"
        })
    });

    return {
        operation: "Actualizar transacción 8",
        status: response.status,
        data: await response.json()
    };
};

const createTransaction = async () => {
    const response = await fetch(`${baseUrl}/transactions`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            account_id: 19,
            category_id: 9,
            type: "expense",
            amount: "70000.00",
            transaction_date: "2026-12-29T20:05:00.000Z",
            description: "Nuevo gasto concurrencia PATCH POST"
        })
    });

    return {
        operation: "Crear nueva transacción",
        status: response.status,
        data: await response.json()
    };
};

const results = await Promise.all([
    updateTransaction(),
    createTransaction()
]);

console.log(JSON.stringify(results, null, 2));