const baseUrl = "http://localhost:3000";

const actualizarGasto = async () => {
    const response = await fetch(`${baseUrl}/transactions/10`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            amount: "10000.00"
        })
    });

    return {
        operacion: "Actualizar gasto 10",
        status: response.status,
        data: await response.json()
    };
};

const crearTransferencia = async () => {
    const response = await fetch(`${baseUrl}/transfers`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            source_account_id: 20,
            destination_account_id: 19,
            amount: "20000.00",
            transfer_date: "2026-12-29T21:15:00.000Z",
            description: "Transferencia concurrente con actualización de gasto"
        })
    });

    return {
        operacion: "Crear transferencia",
        status: response.status,
        data: await response.json()
    };
};

const resultados = await Promise.all([
    actualizarGasto(),
    crearTransferencia()
]);

console.log(resultados);