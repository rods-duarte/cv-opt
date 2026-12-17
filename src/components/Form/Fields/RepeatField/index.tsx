import React, { useEffect, useRef } from "react";
import { AnyFormField } from "@/hooks/useForm";
import FieldRenderer from "../../FieldRenderer";
import { PlusIcon, TrashIcon } from "@heroicons/react/24/solid";

interface RepeatFieldProps {
  formId: string;
  id: string;
  label: string;
  value: Record<string, unknown>[];
  itemLabel?: string;
  error?: string;
  formErrors?: Record<string, string>;
  onChange: (name: string, value: Record<string, unknown>[]) => void;
  fields: AnyFormField[];
  min?: number;
  max?: number;
  canEdit: boolean;
}

export default function RepeatField({
  formId,
  id,
  label,
  itemLabel,
  value = [],
  min = 0,
  max = Number.POSITIVE_INFINITY,
  error,
  formErrors,
  onChange,
  fields,
  canEdit
}: Readonly<RepeatFieldProps>) {
  const keysRef = useRef<string[]>([]);
  const itemsArray = Array.isArray(value) ? value : [];

  while (keysRef.current.length < itemsArray.length) {
    keysRef.current.push(crypto.randomUUID());
  }
  if (keysRef.current.length > itemsArray.length) {
    keysRef.current.length = itemsArray.length;
  }

  const createEmptyItem = () =>
    fields.reduce<Record<string, unknown>>((acc, field) => {
      acc[field.id] = field.type === "repeat" || field.type === "tags" ? [] : "";
      return acc;
    }, {});

  const updateItem = (itemIndex: number, fieldId: string, fieldValue: unknown) => {
    const updatedItems = itemsArray.map((item, index) => {
      if (index === itemIndex) return { ...item, [fieldId]: fieldValue };
      return item;
    });
    onChange(id, updatedItems);
  };

  const addItem = () => {
    keysRef.current.push(crypto.randomUUID());
    onChange(id, [...itemsArray, createEmptyItem()]);
  };

  const removeItem = (itemIndex: number) => {
    if (itemsArray.length <= min) return;
    keysRef.current.splice(itemIndex, 1);
    const updatedItems = itemsArray.filter((_, index) => index !== itemIndex);
    onChange(id, updatedItems);
  };

  const colSpanMap: Record<number, string> = {
    1: "col-span-1", 2: "col-span-2", 3: "col-span-3", 4: "col-span-4",
    5: "col-span-5", 6: "col-span-6", 7: "col-span-7", 8: "col-span-8",
    9: "col-span-9", 10: "col-span-10", 11: "col-span-11", 12: "col-span-12",
  };

  const currentArrayLength = itemsArray.length;

  useEffect(() => {
    if (min > 0 && currentArrayLength < min) {
      const itemsToAdd = min - currentArrayLength;
      const newItems = Array.from({ length: itemsToAdd }).map(() => {
        keysRef.current.push(crypto.randomUUID());
        return fields.reduce<Record<string, unknown>>((acc, field) => {
          acc[field.id] = field.type === "repeat" || field.type === "tags" ? [] : "";
          return acc;
        }, {});
      });
      onChange(id, [...itemsArray, ...newItems]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentArrayLength, min]);

  return (
    <div className="col-span-12 flex flex-col w-full mt-4">
      <div className="border-b border-neutral-800 pb-2 mb-4">
        <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-widest">{label}</h3>
      </div>

      <div className="space-y-6 w-full">
        {itemsArray.length === 0 && !canEdit && (
          <p className="text-sm text-neutral-500 italic">Nenhum item adicionado.</p>
        )}
        {itemsArray.map((item, index) => (
          <div
            key={keysRef.current[index]}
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
                  hidden={!canEdit}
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
                      canEdit={canEdit}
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
          hidden={!canEdit}
        >
          <PlusIcon className="h-4 w-4" />
          Adicionar novo item
        </button>
      )}

      {error && <span className="text-xs font-medium text-red-400 mt-1.5 ml-1">{error}</span>}
    </div>
  );
}