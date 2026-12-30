const url = "http://localhost:3000/transfers";

const createTransfer = async (description) => {
    const response = await fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            source_account_id: 15,
            destination_account_id: 17,
            description,
            amount: "70000.00",
            transfer_date: "2026-12-29T18:40:00.000Z"
        })
    });

    return {
        status: response.status,
        data: await response.json()
    };
};

const results = await Promise.all([
    createTransfer("Prueba transferencia A"),
    createTransfer("Prueba transferencia B")
]);

console.log(JSON.stringify(results, null, 2));