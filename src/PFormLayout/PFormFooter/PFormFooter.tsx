import React, { useMemo } from 'react';
import { type PFormFooterProps as Props } from './PFormFooter.types';
import { Box, Stack } from '@mui/material';
import { useFormState } from '../../PFormContext';
import PFormDivider from '../PFormDivider';

const PFormFooter = ({ children, noLine, hidden }: Props) => {
  /********************************************************************************************************************
   * Use
   * ******************************************************************************************************************/

  const { spacing } = useFormState();

  /********************************************************************************************************************
   * Memo
   * ******************************************************************************************************************/

  const style = useMemo(() => (hidden ? { display: 'none' } : undefined), [hidden]);

  /********************************************************************************************************************
   * Render
   * ******************************************************************************************************************/

  return (
    <Box className='PFormFooter' style={style}>
      <Stack spacing={spacing}>
        {!noLine && (
          <Box sx={{ mt: spacing }}>
            <PFormDivider line />
          </Box>
        )}
        {children}
      </Stack>
    </Box>
  );
};

export default PFormFooter;
