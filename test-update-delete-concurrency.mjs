const baseUrl = "http://localhost:3000";

const actualizar = async () => {
    const response = await fetch(`${baseUrl}/transactions/8`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            amount: "20000.00"
        })
    });

    return {
        operacion: "Actualizar transacción 8",
        status: response.status,
        data: await response.json()
    };
};

const eliminar = async () => {
    const response = await fetch(`${baseUrl}/transactions/8`, {
        method: "DELETE"
    });

    return {
        operacion: "Eliminar transacción 8",
        status: response.status,
        data: await response.json()
    };
};

const resultados = await Promise.all([
    actualizar(),
    eliminar()
]);

console.log(resultados);