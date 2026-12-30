const url = "http://localhost:3000/transfers";

const createTransfer = async (source, destination, description) => {
    const response = await fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            source_account_id: source,
            destination_account_id: destination,
            amount: "70000.00",
            transfer_date: "2026-12-29T19:46:00.000Z",
            description
        })
    });

    return {
        description,
        status: response.status,
        data: await response.json()
    };
};

const results = await Promise.all([
    createTransfer(19, 20, "Transferencia cruzada A hacia B"),
    createTransfer(20, 19, "Transferencia cruzada B hacia A")
]);

console.log(JSON.stringify(results, null, 2));