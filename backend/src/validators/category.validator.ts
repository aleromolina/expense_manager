import type { CategoryType, CreateCategory, CreateSubCategory, UpdateCategory, UpdateSubCategory } from "../types/category.js";


const isCategoryType = (type: unknown): type is CategoryType => {
    return (
        type === 'expense' ||
        type === 'income'
    );
};


export const isNumber = (value: unknown): value is number => {
    return (
        typeof value === 'number' &&
        Number.isInteger(value) &&
        value >= 1 && value <= 4294967295
    );
}

const isString = (value: unknown, maxLength = 80): value is string => {
    return (
        typeof value === 'string' &&
        value.trim().length > 0 &&
        value.length <= maxLength
    );
};

export const validateCategory = (category: unknown): category is CreateCategory => {
    return (
        typeof category === 'object' &&
        category !== null &&
        !Array.isArray(category) &&
        'name' in category &&
        'type' in category &&
        isString(category.name) &&
        isCategoryType(category.type)
    );
};

export const validateSubCategory = (subCategory: unknown): subCategory is CreateSubCategory => {
    return (
        typeof subCategory === 'object' &&
        subCategory !== null &&
        !Array.isArray(subCategory) &&
        'name' in subCategory &&
        'parent_id' in subCategory &&
        isString(subCategory.name, 80) &&
        isNumber(subCategory.parent_id) &&
        !('type' in subCategory)
    );
};

export const validateUpdateCategory = (data: unknown): data is UpdateCategory => {
    if(typeof data !== 'object' || data === null || Array.isArray(data)){
        return false
    }

    const category = data as Record<string, unknown>
    const allowdFields = ['name','type'];
    const keys = Object.keys(category);

    if(keys.some((key) => !allowdFields.includes(key))){
        return false;
    }

    if(keys.length === 0 ){
        return false;
    }

    if('name' in category && !isString(category.name, 80)) return false;
    if('type' in category && !isCategoryType(category.type)) return false;

    return true;
};


export const validateUpdateSubCategory = (data: unknown): data is UpdateSubCategory => {
    if(typeof data !== 'object' || data === null || Array.isArray(data)){
        return false
    }

    const subCategory = data as Record<string, unknown>
    const allowdFields = ['name','parent_id'];
    const keys = Object.keys(subCategory);

    if(keys.some((key) => !allowdFields.includes(key))){
        return false;
    }

    if(keys.length === 0 ){
        return false;
    }

    if('name' in subCategory && !isString(subCategory.name, 80)) return false;
    if('parent_id' in subCategory && !isNumber(subCategory.parent_id)) return false;

    return true;
}


