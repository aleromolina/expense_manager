const url = "http://localhost:3000/transactions";

const createTransaction = async (description) => {
    const response = await fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            account_id: 14,
            category_id: 9,
            type: "expense",
            amount: "70000.00",
            transaction_date: "2026-12-29T18:00:00.000Z",
            description
        })
    });

    return {
        status: response.status,
        data: await response.json()
    };
};

const results = await Promise.all([
    createTransaction("Prueba concurrencia A"),
    createTransaction("Prueba concurrencia B")
]);

console.log(JSON.stringify(results, null, 2));