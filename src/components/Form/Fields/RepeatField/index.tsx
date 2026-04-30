import { FormError, FormField } from "@/hooks/useForm";
import FieldRenderer from "../../FieldRenderer";
import { useEffect } from "react";
import { PlusIcon, XMarkIcon } from "@heroicons/react/24/solid";

interface RepeatFieldProps {
  id: string;
  label: string;
  value: any[];
  error?: FormError | null;
  onChange: (value: any[]) => void;
  fields: FormField<any>[];
  min?: number;
  max?: number;
}

export default function RepeatField({
  id,
  label,
  value = [],
  min = 1,
  max = 2,
  error,
  onChange,
  fields,
}: Readonly<RepeatFieldProps>) {
  const updateItem = (itemIndex: number, fieldId: string, fieldValue: any) => {
    const updatedItems = value.map((item, index) => {
      if (index === itemIndex) {
        return {
          ...item,
          [fieldId]: fieldValue,
        };
      }
      return item;
    });

    onChange(updatedItems);
  };

  const addItem = () => {
    const newItem = fields.reduce((acc, field) => {
      acc[field.id] = "";
      return acc;
    }, {} as Record<string, any>);

    onChange([...value, newItem]);
  };

  const removeItem = (itemIndex: number) => {
    if (value.length === 0) return;
    const updatedItems = value.filter((_, index) => index !== itemIndex);
    onChange(updatedItems);
  };

  const colSpanMap: Record<number, string> = {
    1: "col-span-1",
    2: "col-span-2",
    3: "col-span-3",
    4: "col-span-4",
    5: "col-span-5",
    6: "col-span-6",
    7: "col-span-7",
    8: "col-span-8",
    9: "col-span-9",
    10: "col-span-10",
    11: "col-span-11",
    12: "col-span-12",
  };

  useEffect(() => {
    const minItems = min || 1;

    if (!value || value.length < minItems) {
      const itemsToAdd = minItems - (value?.length || 0);

      const newItems = Array.from({ length: itemsToAdd }).map(() => {
        return fields.reduce((acc, field) => {
          acc[field.id] = undefined;
          return acc;
        }, {} as Record<string, any>);
      });

      onChange([...(value || []), ...newItems]);
    }
  }, []);

  return (
    <>
      <label className="mt-10">{label}</label>
      <div>
        {value.map((item, index) => (
          <div
            key={index}
            className="grid w-full grid-cols-12 gap-4 border rounded-xl bg-neutral-900 border-neutral-800 p-7 my-4 relative"
          >
            <button
              type="button"
              className="absolute top-2 right-2 cursor-pointer"
              disabled={value.length === min}
              onClick={() => removeItem(index)}
            >
              <XMarkIcon
                className={`h-6 w-6 text-red-500 hover:text-red-600 transition-colors 
                  ${value.length === min ? "hidden" : ""}`}
              />
            </button>
            {fields.map((field) => (
              <div
                key={String(field.id)}
                className={`relative ${
                  colSpanMap[field.width || 12]
                } backdrop-blur-lg`}
              >
                <FieldRenderer
                  key={field.id}
                  field={field}
                  value={item[field.id]}
                  onChange={(val) => updateItem(index, field.id, val)}
                />
              </div>
            ))}
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={addItem}
        disabled={value.length >= (max || Infinity)}
        className={`rounded-full bg-sky-500 px-6 py-3 text-md font-semibold text-white
            transition-opacity duration-200 hover:opacity-90
            disabled:cursor-not-allowed disabled:opacity-50
            flex justify-center items-center
            float-right cursor-pointer
      ${
        value.length >= (max || Infinity) ? "opacity-50 cursor-not-allowed" : ""
      }
      
            `}
      >
        <PlusIcon className="h-5 w-5 inline-block" />
      </button>
    </>
  );
}
