
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import Register11Modal from './Register11Modal';

interface Register11ButtonProps {
  variant?: 'default' | 'outline' | 'secondary' | 'ghost';
  size?: 'default' | 'sm' | 'lg';
  className?: string;
}

const Register11Button: React.FC<Register11ButtonProps> = ({
  variant = 'default',
  size = 'default',
  className,
}) => {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <Button
        variant={variant}
        size={size}
        className={className}
        onClick={() => setModalOpen(true)}
      >
        <Plus className="w-4 h-4 mr-2" />
        Register 1:1
      </Button>
      
      <Register11Modal
        open={modalOpen}
        onOpenChange={setModalOpen}
      />
    </>
  );
};

export default Register11Button;
