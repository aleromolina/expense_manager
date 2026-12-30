const baseUrl = "http://localhost:3000";

const eliminar = async () => {
    const response = await fetch(`${baseUrl}/transactions/9`, {
        method: "DELETE"
    });

    return {
        operacion: "Eliminar transacción 9",
        status: response.status,
        data: await response.json()
    };
};

const crear = async () => {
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
            transaction_date: "2026-12-29T20:20:00.000Z",
            description: "Gasto concurrente con eliminación"
        })
    });

    return {
        operacion: "Crear gasto",
        status: response.status,
        data: await response.json()
    };
};

const resultados = await Promise.all([
    eliminar(),
    crear()
]);

console.log(resultados);