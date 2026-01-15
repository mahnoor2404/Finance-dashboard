import { useState, useCallback } from "react";

export const useForm = (initialState) => {
  const [formData, setFormData] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
    setErrors(prev => ({ ...prev, [name]: "" }));
  }, []);

  const resetForm = useCallback(() => {
    setFormData(initialState);
    setErrors({});
  }, [initialState]);

  return { 
    formData, 
    errors, 
    handleChange, 
    resetForm, 
    setErrors, 
    isSubmitting, 
    setIsSubmitting 
  };
};