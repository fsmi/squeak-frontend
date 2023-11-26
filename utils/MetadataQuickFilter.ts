import { DocumentType } from "~/model/generated/graphql";
import { MetadataInfo, MetadataPrimitive, withSuppliedValue } from "./MetadataOperation";

export type QuickFilterSuggestion = {
    data?: FilterValue<Metadata>;
    display: {
        value: string;
        desc: {
            type: 'literal' | 'translate';
            label: string;
        }
    }
};

const DocumentQuickFilterMapping: PerDocument<string> = {
    [DocumentType.WrittenExam]: "w",
    [DocumentType.WrittenMock]: "m",
    [DocumentType.OralExam]: "o",
    [DocumentType.OralReexam]: "r"
};

export const suggestMetadataQuickFilter: (
    prefix: string, 
    metadata: Partial<PerDocument<Metadata[]>>
) => QuickFilterSuggestion[] | undefined = (prefix, metadata) => {
    const [document, key, operation, value] = prefix.replace(/^:+/, '').split(':', 4);
    if (!document) {
        return Object.values(DocumentType).map((d) => {
            return {
                display: {
                    value: `:${DocumentQuickFilterMapping[d]}:`,
                    desc: {
                        type: 'literal',
                        label: d
                    },
                }
            }
        })
    }
    if (key === undefined && !operation) {
        return Object.entries(DocumentQuickFilterMapping)
            .filter(([k,d]) => d.toLowerCase().includes(document.toLowerCase()))
            .map(([k,d]) => {
                return {
                    display: {
                        value: `:${d}:`,
                        desc: {
                            type: 'literal',
                            label: k
                        },
                    }
                }
            })
    }
    const doc: DocumentType | undefined = Object.entries(DocumentQuickFilterMapping)
        .filter(([k,v]) => v === document)
        .map(([k,]) => k)[0] as DocumentType;
    const mdatas = metadata[doc];
    if (!doc || !mdatas || mdatas.length == 0) {
        return undefined;
    }
    if (operation === undefined && !value) {
        return mdatas
            .filter((val) => val.key.toLowerCase().includes(key.toLowerCase()))
            .map((val) => {
                return {
                    display: {
                        value: `:${document}:${val.key}:`,
                        desc: {
                            type: 'translate',
                            label: `metadata.label.${val.key}`
                        },
                    }
                }
            })
    }
    const mdataTemp = mdatas.find((val) => val.key === key && val.type !== 'Tuple' && val.type !== 'List');
    if (!mdataTemp || mdataTemp.type === 'List' || mdataTemp.type === 'Tuple') {
        return undefined;
    }
    const mdata = mdataTemp as MetadataPrimitive & MetadataInfo
    const operations = getMetadataOperations(mdata);
    if (value === undefined) {
        return operations
            .filter((op) => op.display.toLowerCase().includes(operation.toLowerCase()))
            .map((op) => {
                return {
                    data: !op.needsData ? { operation: op, metadata: mdata } : undefined,
                    display: {
                        value: `:${document}:${key}:${op.display}` + (op.needsData ? ':' : ''),
                        desc: {
                            type: 'literal',
                            label: op.display,
                        }
                    }
                }
            })
    }
    const op = operations.find((op) => op.display === operation);
    if (!op || !op.needsData && value) {
        return undefined;
    } 
    const withValue = withSuppliedValue(mdata, value) as WithValue<MetadataPrimitive & MetadataInfo>
    return [{
        data: !!value && value.length > 0 ? { operation: op, metadata: withValue } : undefined,
        display: {
            value: `:${document}:${key}:${operation}:${value}`,
            desc: {
                type: 'literal',
                label: value
            },
        }
    }]
}
