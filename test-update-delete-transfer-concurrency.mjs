const baseUrl = "http://localhost:3000";

const actualizar = async () => {
    const response = await fetch(`${baseUrl}/transfers/7`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            amount: "80000.00"
        })
    });

    return {
        operacion: "Actualizar transferencia 7",
        status: response.status,
        data: await response.json()
    };
};

const eliminar = async () => {
    const response = await fetch(`${baseUrl}/transfers/7`, {
        method: "DELETE"
    });

    return {
        operacion: "Eliminar transferencia 7",
        status: response.status,
        data: await response.json()
    };
};

const resultados = await Promise.all([
    actualizar(),
    eliminar()
]);

console.log(resultados);