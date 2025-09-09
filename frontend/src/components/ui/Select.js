import { forwardRef } from 'react';
import { cn } from '@/lib/utils';

const Select = forwardRef(({ 
  label, 
  error, 
  className, 
  children, 
  disabled,
  ...props 
}, ref) => {
  return (
    <div className="space-y-1">
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      <select
        ref={ref}
        disabled={disabled}
        className={cn(
          "block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-gray-700 placeholder-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm",
          error && "border-red-300 focus:ring-red-500 focus:border-red-500",
          disabled && "bg-gray-50 text-gray-500 cursor-not-allowed",
          className
        )}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}
    </div>
  );
});

Select.displayName = 'Select';

export default Select;
