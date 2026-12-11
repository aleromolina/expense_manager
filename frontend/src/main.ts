interface Expense {
    id: number;
    description: string;
    amount: number;
    category: 
    | "Alimentación" 
    | "Vivienda" 
    | "Servicios públicos" 
    | "Transporte"
    | "Salud" 
    | "Deudas y obligaciones" 
    | "Ahorro e inversión" 
    | "Cuidado personal" 
    | "Ropa y calzado" 
    | "Educación" 
    | "Restaurantes y domicilios" 
    | "Juego y entretenimiento" 
    | "Regalos y celebraciones" 
    | "Imprevistos";
    date: Date;
}




//Donde se almacenan los gastos
const expenses: Expense[] = [   {
        id: 2,
        description: "Almuerzo",
        amount: 20000,
        category: "Alimentación",
        date: new Date()
    },
    {
        id: 3,
        description: "Transporte",
        amount: 8000,
        category: "Transporte",
        date: new Date()
    },
    {
        id: 4,
        description: "Medicamentos",
        amount: 12000,
        category: "Salud",
        date: new Date()
    }];




const validateExpense = (expense: Expense): boolean | never => {

    if (expense.description.trim() === '') {
        throw new Error('Debe llenar la descripción');
    }

    if (expense.amount <= 0) {
        throw new Error('El valor debe ser mayor a 0');
    }

    return true
};



const addExpense = (expense: Expense): void =>{
    expenses.push(expense);
};



const registerExpense = (expense: Expense):void => {
        try {                              
            validateExpense(expense);
            addExpense(expense);
            console.log('Gasto registrado Correctamente');

        } catch (error) {
            //Se comprueba que sea un error de Js
            if(error instanceof Error){
                console.log('Error: ', error);
            }
        }
    }


const calculateTotal = (expenses: Expense[]): number =>{
    const total = expenses.reduce<number>((acc, expe) => acc + expe.amount,0);
    return total;
};

const getExpensesByCategory = (expenses: Expense[], category: Expense["category"]): Expense[] => {
    const gastosForCategory = expenses.filter((item) => item.category === category);
    return gastosForCategory;
};

const deleteExpense = (expenses: Expense[], id: number): Expense[] => {
    return expenses.filter((item) => item.id !== id);
}

const updateExpense = (expenses: Expense[], id: number, newAmount: number): Expense[] => {
    return expenses.map((expense) => {
        if(expense.id === id){
            return {...expense, amount: newAmount};
        }
        return expense;
    })
}

const newExpense: Expense = {
    id:1,
    description: 'Almuerzo',
    amount: 20000,
    category: "Alimentación",
    date: new Date(),
};

// Pruebas:
const expense1: Expense = {
    id: 1,
    description: "Almuerzo",
    amount: 20000,
    category: "Alimentación",
    date: new Date()
};

const expense2: Expense = {
    id: 2,
    description: "",
    amount: -5000,
    category: "Salud",
    date: new Date()
};


registerExpense(expense2);