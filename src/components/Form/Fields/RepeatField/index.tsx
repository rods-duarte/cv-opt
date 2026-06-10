import React, { useEffect } from "react";
import { FormField } from "@/hooks/useForm";
import FieldRenderer from "../../FieldRenderer";
import { PlusIcon, TrashIcon } from "@heroicons/react/24/solid";

interface RepeatFieldProps {
  formId: string;
  id: string;
  label: string;
  value: any[];
  itemLabel?: string;
  error?: string;
  formErrors?: Record<string, string>;
  onChange: (name: string, value: any[]) => void;
  fields: FormField<any>[];
  min?: number;
  max?: number;
}

export default function RepeatField({
  formId,
  id,
  label,
  itemLabel,
  value = [],
  min = 1,
  max = Number.POSITIVE_INFINITY,
  error,
  formErrors,
  onChange,
  fields,
}: Readonly<RepeatFieldProps>) {
  
  const updateItem = (itemIndex: number, fieldId: string, fieldValue: any) => {
    const updatedItems = value.map((item, index) => {
      if (index === itemIndex) return { ...item, [fieldId]: fieldValue };
      return item;
    });
    onChange(id, updatedItems);
  };

  const addItem = () => {
    const newItem = fields.reduce((acc, field) => {
      acc[field.id] = field.type === "repeat" || field.type === "tags" ? [] : "";
      return acc;
    }, {} as Record<string, any>);
    newItem._uid = crypto.randomUUID();
    const currentArray = Array.isArray(value) ? value : [];
    onChange(id, [...currentArray, newItem]);
  };

  const removeItem = (itemIndex: number) => {
    if (value.length <= min) return;
    const updatedItems = value.filter((_, index) => index !== itemIndex);
    onChange(id, updatedItems);
  };

  const colSpanMap: Record<number, string> = {
    1: "col-span-1", 2: "col-span-2", 3: "col-span-3", 4: "col-span-4",
    5: "col-span-5", 6: "col-span-6", 7: "col-span-7", 8: "col-span-8",
    9: "col-span-9", 10: "col-span-10", 11: "col-span-11", 12: "col-span-12",
  };

  const currentArrayLength = Array.isArray(value) ? value.length : 0;

  useEffect(() => {
    const minItems = min || 1;
    const currentArray = Array.isArray(value) ? value : [];

    if (currentArray.length < minItems) {
      const itemsToAdd = minItems - currentArray.length;
      const newItems = Array.from({ length: itemsToAdd }).map(() => {
        const newItem = fields.reduce((acc, field) => {
          acc[field.id] = field.type === "repeat" || field.type === "tags" ? [] : "";
          return acc;
        }, {} as Record<string, any>);
        newItem._uid = crypto.randomUUID();
        return newItem;
      });
      onChange(id, [...currentArray, ...newItems]);
    } else {
      let needsUpdate = false;
      const sanitizedItems = currentArray.map((item) => {
        if (!item._uid) {
          needsUpdate = true;
          return { ...item, _uid: crypto.randomUUID() };
        }
        return item;
      });
      if (needsUpdate) onChange(id, sanitizedItems);
    }
  }, [currentArrayLength, min]);

  const itemsArray = Array.isArray(value) ? value : [];

  return (
    <div className="col-span-12 flex flex-col w-full mt-4">
      <div className="border-b border-neutral-800 pb-2 mb-4">
        <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-widest">{label}</h3>
      </div>

      <div className="space-y-6 w-full">
        {itemsArray.map((item, index) => (
          <div
            key={item._uid}
            className="w-full rounded-xl bg-neutral-900/40 border border-neutral-800 overflow-hidden transition-all duration-200 hover:border-neutral-700/60"
          >
            <div className="bg-neutral-900/90 px-5 py-2.5 border-b border-neutral-800 flex justify-between items-center">
              <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">
                {itemLabel || `Item` }{` ${index + 1}`}
              </span>
              {itemsArray.length > min && (
                <button
                  type="button"
                  onClick={() => removeItem(index)}
                  className="flex items-center gap-1 text-xs font-semibold text-red-400/80 hover:text-red-400 bg-red-500/5 hover:bg-red-500/10 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                >
                  <TrashIcon className="h-3.5 w-3.5" />
                  Remover
                </button>
              )}
            </div>

            <div className="grid grid-cols-12 gap-4 p-5">
              {fields.map((field) => {
                const expectedErrorId = `${id}[${index}].${String(field.id)}`;
                const errorMessage = formErrors?.[expectedErrorId];

                return (
                  <div key={String(field.id)} className={`relative ${colSpanMap[field.width || 12]}`}>
                    <FieldRenderer
                      formId={`${formId}-${id}_${index}`}
                      field={field}
                      value={item[field.id]}
                      error={errorMessage}
                      formErrors={formErrors}
                      onChange={(fieldName, val) => updateItem(index, fieldName, val)}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {itemsArray.length < (max || Infinity) && (
        <button
          type="button"
          onClick={addItem}
          className="w-full mt-4 flex justify-center items-center gap-2 py-3 border-2 border-dashed border-neutral-800 hover:border-neutral-600 bg-neutral-900/10 hover:bg-neutral-900/40 text-neutral-400 hover:text-neutral-200 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer"
        >
          <PlusIcon className="h-4 w-4" />
          Adicionar novo item
        </button>
      )}

      {error && <span className="text-xs font-medium text-red-400 mt-1.5 ml-1">{error}</span>}
    </div>
  );
}