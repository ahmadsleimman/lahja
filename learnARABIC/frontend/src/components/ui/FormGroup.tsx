import React from 'react';

interface FormGroupProps {
  children: React.ReactNode;
  title?: string;
  description?: string;
  className?: string;
  variant?: 'default' | 'card' | 'section';
}

const FormGroup: React.FC<FormGroupProps> = ({
  children,
  title,
  description,
  className = '',
  variant = 'default'
}) => {
  const variantClasses = {
    default: '',
    card: 'bg-white p-6 rounded-xl border border-gray-200 shadow-sm',
    section: 'bg-gray-50 p-6 rounded-xl border border-gray-200'
  };

  return (
    <div className={`${variantClasses[variant]} ${className}`}>
      {(title || description) && (
        <div className="mb-6">
          {title && (
            <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
          )}
          {description && (
            <p className="text-sm text-gray-600">{description}</p>
          )}
        </div>
      )}
      <div className="space-y-4">
        {children}
      </div>
    </div>
  );
};

export default FormGroup;
