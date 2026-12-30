const baseUrl = "http://localhost:3000";

const actualizar = async () => {
    const response = await fetch(`${baseUrl}/transfers/6`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            amount: "20000.00"
        })
    });

    return {
        operacion: "Actualizar transferencia 6",
        status: response.status,
        data: await response.json()
    };
};

const crear = async () => {
    const response = await fetch(`${baseUrl}/transfers`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            source_account_id: 20,
            destination_account_id: 19,
            amount: "20000.00",
            transfer_date: "2026-12-29T20:30:00.000Z",
            description: "Transferencia concurrente de prueba"
        })
    });

    return {
        operacion: "Crear transferencia",
        status: response.status,
        data: await response.json()
    };
};

const resultados = await Promise.all([
    actualizar(),
    crear()
]);

console.log(resultados);