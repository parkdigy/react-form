import React, { useMemo, useState } from 'react';
import classNames from 'classnames';
import { Box, Collapse, Stack } from '@mui/material';
import { type PFormBlockProps as Props } from './PFormBlock.types';
import { PFormContext, useFormState } from '../../PFormContext';
import PFormDivider from '../PFormDivider';
import { useFirstSkipChanged } from '@pdg/react-hook';

const PFormBlock = ({
  ref,
  /********************************************************************************************************************/

  variant: initVariant,
  size: initSize,
  color: initColor,
  spacing: initSpacing,
  focused: initFocused,
  labelShrink: initLabelShrink,
  fullWidth: initFullWidth,
  /********************************************************************************************************************/
  icon,
  label,
  line,
  lineVerticalMargin,
  error,
  warning,
  endAdornment,
  /********************************************************************************************************************/
  hidden,
  collapse,
  collapseIn: initCollapseIn,
  /********************************************************************************************************************/
  children,
  className,
  style: initStyle,
  sx,
}: Props) => {
  /********************************************************************************************************************
   * FormState
   * ******************************************************************************************************************/

  const {
    variant: formVariant,
    size: formSize,
    color: formColor,
    spacing: formSpacing,
    focused: formFocused,
    labelShrink: formLabelShrink,
    fullWidth: formFullWidth,
    ...otherFormState
  } = useFormState();

  /********************************************************************************************************************
   * Memo - FormState
   * ******************************************************************************************************************/

  const variant = initVariant ?? formVariant;
  const size = initSize ?? formSize;
  const color = initColor ?? formColor;
  const spacing = initSpacing ?? formSpacing;
  const focused = initFocused ?? formFocused;
  const labelShrink = initLabelShrink ?? formLabelShrink;
  const fullWidth = initFullWidth ?? formFullWidth;

  /********************************************************************************************************************
   * collapseIn
   * ******************************************************************************************************************/

  const [collapseIn, setCollapseIn] = useState(initCollapseIn);
  useFirstSkipChanged(() => setCollapseIn(initCollapseIn), [initCollapseIn]);

  /********************************************************************************************************************
   * Memo
   * ******************************************************************************************************************/

  /** style */
  const style = useMemo(() => {
    if (hidden) {
      return { ...initStyle, display: 'none' };
    } else {
      return initStyle;
    }
  }, [hidden, initStyle]);

  /** Container */
  const Container = useMemo(() => {
    return collapse ? Collapse : React.Fragment;
  }, [collapse]);

  /** containerProps */
  const containerProps = useMemo(() => {
    return collapse ? { in: collapseIn } : undefined;
  }, [collapse, collapseIn]);

  /********************************************************************************************************************
   * Render
   * ******************************************************************************************************************/

  return (
    <PFormContext.Provider
      value={{ ...otherFormState, variant, size, color, spacing, focused, labelShrink, fullWidth }}
    >
      <Box ref={ref} className={classNames(className, 'PFormBlock')} style={style} sx={sx}>
        <Stack spacing={spacing}>
          {(icon || label || line || collapse) && (
            <PFormDivider
              className='PFormBlock-header'
              collapse={collapse}
              collapseIn={collapseIn}
              size={size}
              icon={icon}
              color={color}
              label={label}
              line={line}
              error={error}
              warning={warning}
              lineVerticalMargin={lineVerticalMargin}
              hidden={hidden}
              endAdornment={endAdornment}
              onCollapseChange={collapse ? (newCollapseIn) => setCollapseIn(newCollapseIn) : undefined}
            />
          )}
          <Stack>
            <Container {...containerProps}>
              <Stack spacing={spacing}>
                <Box className='PFormBlock-body'>
                  <Stack className='PFormBlock-content' spacing={spacing}>
                    {children}
                  </Stack>
                </Box>
              </Stack>
            </Container>
          </Stack>
        </Stack>
      </Box>
    </PFormContext.Provider>
  );
};

export default PFormBlock;
