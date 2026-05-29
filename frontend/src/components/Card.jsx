import React from 'react';

const Card = ({ children, className = '' }) => {
  return <div className={`card card-lg ${className}`.trim()}>{children}</div>;
};

export default Card;
