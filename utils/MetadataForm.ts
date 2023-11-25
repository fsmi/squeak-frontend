export type CommonMetadataDiplay<T = any> = {
    label?: string;
    labels?: string;
    tooltip?: 'question' | 'description';
    items?: T[];
    title?: boolean | string;
    desc?: boolean | string;
    rules?: ((data: T) => boolean)[];
    validateOn?: 
        | 'lazy'
        | 'blur'
        | 'input'
        | 'submit'
        | 'blur lazy'
        | 'input lazy'
        | 'submit lazy'
        | 'lazy blur'
        | 'lazy input'
        | 'lazy submit';
};