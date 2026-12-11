import React, { type ReactElement } from 'react';
import classNames from 'classnames';
import { type PSearchGroupProps } from './PSearchGroup.types';
import { Grid } from '@mui/material';
import { PFormHidden } from '../../PFormItemTextFieldBase';
import { StyledItem } from './PSearchGroup.style.private';

/********************************************************************************************************************
 * isReactFragment
 * ******************************************************************************************************************/
const isReactFragment = (child: ReactElement) => {
  try {
    return child.type.toString() === React.Fragment.toString();
  } catch {
    return false;
  }
};

/********************************************************************************************************************
 * removeReactFragment
 * ******************************************************************************************************************/
const removeReactFragment = (el: ReactElement, key?: string | number): any => {
  if (isReactFragment(el)) {
    const children: ReactElement | ReactElement[] = (el.props as any).children;
    if (children) {
      if (Array.isArray(children)) {
        return children.map((child, idx) => {
          if (React.isValidElement(child)) {
            return removeReactFragment(child, idx);
          } else {
            return <Grid key={idx}>{child}</Grid>;
          }
        });
      } else {
        return (
          <StyledItem key={key} style={{ display: el.type === PFormHidden ? 'none' : undefined }}>
            {el}
          </StyledItem>
        );
      }
    } else {
      return (
        <StyledItem key={key} style={{ display: el.type === PFormHidden ? 'none' : undefined }}>
          {el}
        </StyledItem>
      );
    }
  } else {
    return (
      <StyledItem key={key} style={{ display: el.type === PFormHidden ? 'none' : undefined }}>
        {el}
      </StyledItem>
    );
  }
};

/********************************************************************************************************************
 * PSearchGroup
 * ******************************************************************************************************************/
const PSearchGroup = ({
  children,
  className,
  style,
  sx,
  /********************************************************************************************************************/
  max,
  align,
  hidden,
  spacing = 1,
}: PSearchGroupProps) => {
  return (
    <Grid
      className={classNames(className, 'PSearchGroup')}
      style={{ flex: max ? 1 : undefined, display: hidden ? 'none' : undefined }}
    >
      <Grid
        container
        wrap='wrap'
        spacing={spacing}
        style={{
          ...style,
          alignItems: 'center',
          justifyContent: align === undefined || align === 'left' ? 'start' : align === 'center' ? 'center' : 'end',
        }}
        sx={sx}
      >
        {React.Children.map(children, (child) => {
          if (React.isValidElement(child)) {
            return removeReactFragment(child);
          } else {
            return child;
          }
        })}
      </Grid>
    </Grid>
  );
};

export default PSearchGroup;
