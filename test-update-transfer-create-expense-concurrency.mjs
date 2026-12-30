const baseUrl = "http://localhost:3000";

const actualizarTransferencia = async () => {
    const response = await fetch(`${baseUrl}/transfers/6`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            amount: "60000.00"
        })
    });

    return {
        operacion: "Actualizar transferencia 6",
        status: response.status,
        data: await response.json()
    };
};

const crearGasto = async () => {
    const response = await fetch(`${baseUrl}/transactions`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            account_id: 20,
            category_id: 9,
            type: "expense",
            amount: "40000.00",
            transaction_date: "2026-12-29T20:40:00.000Z",
            description: "Gasto concurrente con actualización de transferencia"
        })
    });

    return {
        operacion: "Crear gasto en cuenta 20",
        status: response.status,
        data: await response.json()
    };
};

const resultados = await Promise.all([
    actualizarTransferencia(),
    crearGasto()
]);

console.log(resultados);