import PrivateEmbedPicker from '../PrivateEmbedPicker/PrivateEmbedPicker';
import React, { type ReactNode, useCallback, useId, useMemo, useRef, useState } from 'react';
import classNames from 'classnames';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import {
  LocalizationProvider,
  DesktopDatePicker,
  type DateValidationError,
  type DesktopDatePickerProps,
  type PickersTextFieldSlotProps,
  type PickersInputBaseProps,
} from '@mui/x-date-pickers';
import { ClickAwayListener, InputAdornment, FormHelperText } from '@mui/material';
import { PIcon, PIconText } from '@pdg/react-component';
import {
  type PrivateDatePickerProps as Props,
  type PrivateDatePickerCommands,
  type PrivateDatePickerValue,
} from './PrivateDatePicker.types';
import { useFormState } from '../../PFormContext';
import {
  checkDateAvailable,
  getAvailableDate,
  getAvailableDateVal,
  getDateTimeFormat,
  getDateTimeFormValueFormat,
  getDateValForAvailableDate,
  getDateValidationErrorText,
  makeAvailableDate,
} from '../../@util.private';
import {
  PrivateStaticDatePicker,
  type PrivateStaticDatePickerCommands,
  type PrivateStaticDatePickerUnit,
} from '../PrivateStaticDatePicker';
import { PrivateStyledTooltip } from '../PrivateStyledTooltip';
import './PrivateDatePicker.scss';
import { empty, notEmpty } from '@pdg/compare';
import { useAutoUpdateRef, useEventEffect, useFirstSkipChanged, useForwardRef } from '@pdg/react-hook';
import { Dayjs } from 'dayjs';

export const PrivateDatePickerInternal = ({
  embedded = false,
  ref,
  /********************************************************************************************************************/
  variant: initVariant,
  size: initSize,
  color: initColor,
  focused: initFocused,
  labelShrink: initLabelShrink,
  fullWidth: initFullWidth,
  /********************************************************************************************************************/
  name,
  type,
  time,
  value: initValue = null,
  data: initData,
  label: initLabel,
  labelIcon,
  format,
  formValueFormat: initFormValueFormat,
  required,
  readOnly,
  disabled: initDisabled,
  width,
  error: initError,
  helperText,
  minDate,
  maxDate,
  disableFuture,
  disablePast,
  exceptValue,
  icon,
  startAdornment,
  endAdornment,
  align = 'center',
  hours,
  minutes,
  seconds,
  minuteInterval,
  secondInterval,
  enableKeyboardInput,
  hidden: initHidden,
  showDaysOutsideCurrentMonth = true,
  onChange,
  onValidate: initOnValidate,
  /********************************************************************************************************************/
  className,
  style: initStyle,
  sx,
  ...otherProps
}: Props & { embedded?: boolean }) => {
  /********************************************************************************************************************
   * ID
   * ******************************************************************************************************************/

  const id = useId();
  const embeddedRef = useRef<HTMLFieldSetElement>(null);

  /********************************************************************************************************************
   * Ref
   * ******************************************************************************************************************/

  const initValueRef = useAutoUpdateRef(initValue);
  const privateStaticDatePickerRef = useRef<PrivateStaticDatePickerCommands>(null);
  const textFieldInputRef = useRef<HTMLInputElement>(null);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout>>(null);
  const mouseDownTimeRef = useRef<number>(null);
  const datePickerErrorRef = useRef<DateValidationError>(null);
  const openValueRef = useRef<PrivateDatePickerValue | null>(initValue);
  const onValidateRef = useAutoUpdateRef(initOnValidate);
  const onChangeRef = useAutoUpdateRef(onChange);

  /********************************************************************************************************************
   * FormState
   * ******************************************************************************************************************/

  const {
    variant: formVariant,
    size: formSize,
    color: formColor,
    focused: formFocused,
    labelShrink: formLabelShrink,
    fullWidth: formFullWidth,
    disabled: formDisabled,
    formColWithHelperText,
    onAddValueItem,
    onRemoveValueItem,
    onValueChange,
    onValueChangeByUser,
    onRequestSearchSubmit,
  } = useFormState<PrivateDatePickerValue, false>();

  /********************************************************************************************************************
   * Value
   * ******************************************************************************************************************/

  const variant = initVariant ?? formVariant;
  const size = initSize ?? formSize;
  const color = initColor ?? formColor;
  const focused = initFocused ?? formFocused;
  const labelShrink = initLabelShrink ?? formLabelShrink;
  const fullWidth = initFullWidth ?? formFullWidth;

  /********************************************************************************************************************
   * State
   * ******************************************************************************************************************/

  const [isOpen, setIsOpen] = useState(false);
  const [errorHelperText, setErrorHelperText] = useState<Props['helperText']>();

  /** timeError */
  const [timeError, _setTimeError] = useState<DateValidationError>(null);
  const timeErrorRef = useAutoUpdateRef(timeError);
  const setTimeError = useCallback(
    (newValue: typeof timeError) => {
      _setTimeError(newValue);
      timeErrorRef.current = newValue;
    },
    [timeErrorRef]
  );

  /** error */
  const [error, _setError] = useState(initError);
  useFirstSkipChanged(() => _setError(initError), [initError]);
  const errorRef = useAutoUpdateRef(error);
  const setError = useCallback(
    (newValue: typeof error) => {
      _setError(newValue);
      errorRef.current = newValue;
    },
    [errorRef]
  );

  /** data */
  const [data, _setData] = useState(initData);
  useFirstSkipChanged(() => _setData(initData), [initData]);
  const dataRef = useAutoUpdateRef(data);
  const setData = useCallback(
    (newValue: typeof data) => {
      _setData(newValue);
      dataRef.current = newValue;
    },
    [dataRef]
  );

  /** disabled */
  const finalInitDisabled = initDisabled ?? formDisabled;
  const [disabled, setDisabled] = useState(finalInitDisabled);
  useFirstSkipChanged(() => setDisabled(finalInitDisabled), [finalInitDisabled]);

  /** hidden */
  const [hidden, setHidden] = useState(initHidden);
  useFirstSkipChanged(() => setHidden(initHidden), [initHidden]);

  /********************************************************************************************************************
   * Memo
   * ******************************************************************************************************************/

  const availableDate = useMemo(
    () => makeAvailableDate(minDate, maxDate, !!disablePast, !!disableFuture),
    [disableFuture, disablePast, maxDate, minDate]
  );

  /********************************************************************************************************************
   * Function
   * ******************************************************************************************************************/

  /** setErrorErrorHelperText */
  const setErrorErrorHelperText = useCallback(
    (error: boolean, helperText: ReactNode) => {
      setError(error);
      setErrorHelperText(error ? helperText : undefined);
    },
    [setError]
  );

  /** validate */
  const validate = useCallback(
    (value: PrivateDatePickerValue) => {
      if (required && empty(value)) {
        setErrorErrorHelperText(true, '필수 입력 항목입니다.');
        return false;
      }
      if (value && !value.isValid()) {
        setErrorErrorHelperText(true, '형식이 일치하지 않습니다.');
        return false;
      }
      if (datePickerErrorRef.current) {
        setErrorErrorHelperText(true, getDateValidationErrorText(datePickerErrorRef.current));
        return false;
      }
      if (timeErrorRef.current) {
        setErrorErrorHelperText(true, getDateValidationErrorText(timeErrorRef.current));
        return false;
      }
      if (onValidateRef.current) {
        const onValidateResult = onValidateRef.current(value);
        if (onValidateResult != null && onValidateResult !== true) {
          setErrorErrorHelperText(true, onValidateResult);
          return false;
        }
      }

      setErrorErrorHelperText(false, undefined);

      return true;
    },
    [required, timeErrorRef, onValidateRef, setErrorErrorHelperText]
  );
  const validateRef = useAutoUpdateRef(validate);

  /** focus */
  const focus = useCallback(() => {
    if (embedded) embeddedRef.current?.focus();
    else textFieldInputRef.current?.focus();
  }, [embedded, textFieldInputRef]);

  /********************************************************************************************************************
   * value
   * ******************************************************************************************************************/

  const [value, _setValue] = useState(initValue);
  useFirstSkipChanged(() => _setValue(initValue), [initValue]);
  const valueRef = useAutoUpdateRef(value);
  const setValue = useCallback(
    (newValue: Dayjs | null) => {
      _setValue(newValue);
      valueRef.current = newValue;
    },
    [valueRef]
  );

  const [inputValue, setInputValue] = useState<PrivateDatePickerValue>(value);
  useFirstSkipChanged(() => setInputValue(value), [value]);

  /** value 변경 함수 */
  const updateValue = useCallback(
    (newValue: PrivateDatePickerValue) => {
      const finalValue = newValue;
      setValue(finalValue);

      if (errorRef.current) validateRef.current(finalValue);
      onChangeRef.current?.(finalValue);
      onValueChange(name, finalValue);

      if (type !== 'time' && time && finalValue && (availableDate[0] || availableDate[1])) {
        const availableDateVal = getAvailableDateVal(availableDate, type, time);
        const valueVal = getDateValForAvailableDate(finalValue, type, time);
        let timeError: DateValidationError = null;

        if (availableDateVal[0] && valueVal < availableDateVal[0]) {
          timeError = 'minDate';
        }
        if (timeError == null && availableDateVal[1] && valueVal > availableDateVal[1]) {
          timeError = 'maxDate';
        }

        setTimeError(timeError);
      } else {
        setTimeError(null);
      }

      return finalValue;
    },
    [availableDate, errorRef, name, onChangeRef, onValueChange, setTimeError, setValue, time, type, validateRef]
  );

  /********************************************************************************************************************
   * Effect
   * ******************************************************************************************************************/

  useEventEffect(() => {
    if (error && !timeError) {
      validateRef.current(valueRef.current);
    }
  }, [error, timeError]);

  useEventEffect(() => {
    if (isOpen) {
      openValueRef.current = value;
    } else {
      if (openValueRef.current !== value) {
        let runOnRequestSearchSubmit;
        if (openValueRef.current && value) {
          runOnRequestSearchSubmit = !openValueRef.current.isSame(value, 'second');
        } else {
          runOnRequestSearchSubmit = true;
        }

        if (runOnRequestSearchSubmit) {
          onRequestSearchSubmit(name, value);
        }
      }
    }
  }, [isOpen]);

  /********************************************************************************************************************
   * Commands
   * ******************************************************************************************************************/

  const commands = useMemo<PrivateDatePickerCommands>(
    () => ({
      getType: () => 'default',
      getName: () => name,
      getReset: () => initValueRef.current,
      reset: () => updateValue(initValueRef.current),
      getValue: () => valueRef.current,
      setValue: updateValue,
      getData: () => dataRef.current,
      setData,
      isExceptValue: () => !!exceptValue,
      isDisabled: () => !!disabled,
      setDisabled,
      isHidden: () => !!hidden,
      setHidden,
      focus,
      focusValidate: focus,
      validate: () => validateRef.current(valueRef.current),
      setError: setErrorErrorHelperText,
      getFormValueFormat: () => (initFormValueFormat ? initFormValueFormat : getDateTimeFormValueFormat(type, time)),
    }),
    [
      dataRef,
      disabled,
      exceptValue,
      focus,
      hidden,
      initFormValueFormat,
      initValueRef,
      name,
      setData,
      setErrorErrorHelperText,
      time,
      type,
      updateValue,
      validateRef,
      valueRef,
    ]
  );

  useForwardRef(
    ref,
    commands,
    (commands: PrivateDatePickerCommands) => onAddValueItem(id, commands),
    () => onRemoveValueItem(id)
  );

  /********************************************************************************************************************
   * Event Handler
   * ******************************************************************************************************************/

  /** handleChange */
  const handleChange = useCallback(
    (unit: PrivateStaticDatePickerUnit, newValue: PrivateDatePickerValue, keyboardInputValue?: string) => {
      let isUpdateValue = true;
      if (notEmpty(keyboardInputValue)) {
        if (newValue) {
          if (!newValue.isValid()) {
            isUpdateValue = false;
          }
        }
      }

      let finalValue = newValue;

      if (isUpdateValue) {
        if (type !== 'time' && finalValue != null && keyboardInputValue == null) {
          const checkResult = checkDateAvailable(finalValue, availableDate, type, time);
          if (checkResult !== 'available') {
            const availableDateDate = getAvailableDate(availableDate, type, time);
            if (checkResult === 'min') {
              if (availableDateDate[0]) finalValue = availableDateDate[0];
            } else if (checkResult === 'max') {
              if (availableDateDate[1]) finalValue = availableDateDate[1];
            }
          }
        }

        let runOnRequestSearchSubmit = false;

        if (notEmpty(keyboardInputValue)) {
          if (!time || unit !== 'action_date') {
            runOnRequestSearchSubmit = !isOpen; // 팝업창 열리지 않은 상태에서 날짜 키보드로 변경
            setIsOpen(false);
          }
        } else if (time) {
          if (time === unit) setIsOpen(false);
        } else {
          setIsOpen(false);
        }
        updateValue(finalValue);

        setTimeout(() => {
          onValueChangeByUser(name, finalValue);
          if (embedded && (time ? unit === time : unit === 'date')) onRequestSearchSubmit(name, finalValue);
          if (runOnRequestSearchSubmit) {
            onRequestSearchSubmit(name, finalValue);
          }
        });

        if (time) {
          if (finalValue) {
            switch (unit) {
              case 'date':
              case 'action_date':
                // privateStaticDatePickerRef.current?.timeSelectScrollToDate(finalValue);
                break;
              case 'hour':
                // privateStaticDatePickerRef.current?.timeSelectScrollToDate(finalValue, ['minute', 'second']);
                break;
              case 'minute':
                // privateStaticDatePickerRef.current?.timeSelectScrollToDate(finalValue, ['second']);
                break;
            }
          }
        }
      }

      setInputValue(finalValue);
    },
    [
      setInputValue,
      type,
      time,
      updateValue,
      availableDate,
      isOpen,
      onValueChangeByUser,
      name,
      onRequestSearchSubmit,
      embedded,
    ]
  );

  /** handleContainerFocus */
  const handleContainerFocus = useCallback(() => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
  }, []);

  /** handleContainerBlur */
  const handleContainerBlur = useCallback(() => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }

    if (!mouseDownTimeRef.current || new Date().getTime() - mouseDownTimeRef.current > 100) {
      closeTimeoutRef.current = setTimeout(() => {
        closeTimeoutRef.current = null;
        setIsOpen(false);
      }, 10);
    }
  }, []);

  /** handleContainerMouseDown */
  const handleContainerMouseDown = useCallback(() => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    mouseDownTimeRef.current = new Date().getTime();
  }, []);

  /********************************************************************************************************************
   * Memo
   * ******************************************************************************************************************/

  /** slotHtmlInputProps */
  const slotHtmlInputProps = useMemo(() => {
    const readOnly = !enableKeyboardInput;
    const inputProps: PickersTextFieldSlotProps<PickersInputBaseProps>['htmlInput'] = {
      readOnly,
    };
    if (readOnly) {
      inputProps.tabIndex = -1;
    }
    return inputProps;
  }, [enableKeyboardInput]);

  /** slotInputProps */
  const slotInputProps = useMemo(() => {
    const muiInputProps: PickersTextFieldSlotProps<PickersInputBaseProps>['input'] = {};
    if (startAdornment || icon || muiInputProps.startAdornment) {
      muiInputProps.startAdornment = (
        <>
          {icon && (
            <InputAdornment position='start'>
              <PIcon size='small'>{icon}</PIcon>
            </InputAdornment>
          )}
          {startAdornment && <InputAdornment position='start'>{startAdornment}</InputAdornment>}
          {muiInputProps.startAdornment}
        </>
      );
    }
    if (endAdornment) {
      muiInputProps.endAdornment = (
        <>{endAdornment && <InputAdornment position='end'>{endAdornment}</InputAdornment>}</>
      );
    } else {
      muiInputProps.endAdornment = <InputAdornment position='end' />;
    }
    return muiInputProps;
  }, [endAdornment, icon, startAdornment]);

  /** slotProps */
  const slotProps = useMemo((): DesktopDatePickerProps['slotProps'] => {
    return {
      textField: {
        className: classNames('input-text-field', `align-${align}`),
        inputRef: textFieldInputRef,
        variant,
        size,
        color,
        focused,
        readOnly: !enableKeyboardInput,
        slotProps: {
          inputLabel: labelShrink ? { shrink: labelShrink } : undefined,
          input: slotInputProps,
          htmlInput: slotHtmlInputProps,
        },
        required,
        fullWidth,
        helperText: undefined,
        error: !!error || !!timeError,
        style: width != null ? { ...initStyle, width } : initStyle,
        sx,
        onFocus: () => {
          setIsOpen(true);
        },
        onClick: () => {
          setIsOpen(true);
        },
      },
    };
  }, [
    align,
    variant,
    size,
    color,
    focused,
    enableKeyboardInput,
    labelShrink,
    slotInputProps,
    slotHtmlInputProps,
    required,
    fullWidth,
    error,
    timeError,
    width,
    initStyle,
    sx,
  ]);

  /********************************************************************************************************************
   * Render
   * ******************************************************************************************************************/

  if (embedded) {
    return (
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <PrivateEmbedPicker
          name={name}
          label={initLabel}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          hidden={hidden}
          fullWidth={fullWidth}
          error={error}
          helperText={!formColWithHelperText ? (error && !!errorHelperText ? errorHelperText : helperText) : undefined}
          pickerRef={embeddedRef}
          className={className}
          style={initStyle}
          sx={sx}
        >
          <PrivateStaticDatePicker
            {...otherProps}
            ref={privateStaticDatePickerRef}
            type={type}
            time={time}
            value={value}
            availableDate={availableDate}
            minDate={minDate}
            maxDate={maxDate}
            disablePast={disablePast}
            disableFuture={disableFuture}
            hours={hours}
            minutes={minutes}
            seconds={seconds}
            minuteInterval={minuteInterval}
            secondInterval={secondInterval}
            showDaysOutsideCurrentMonth={showDaysOutsideCurrentMonth}
            onChange={handleChange}
            onAccept={() => !time && setIsOpen(false)}
            onClose={undefined}
          />
        </PrivateEmbedPicker>
      </LocalizationProvider>
    );
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <ClickAwayListener mouseEvent='onMouseDown' touchEvent='onTouchStart' onClickAway={() => setIsOpen(false)}>
        <div
          className={classNames(className, 'PrivateDatePicker')}
          style={{
            display: hidden ? 'none' : fullWidth ? 'block' : 'inline-block',
            flex: fullWidth ? 1 : undefined,
          }}
          onMouseDown={handleContainerMouseDown}
          onFocus={handleContainerFocus}
          onBlur={handleContainerBlur}
        >
          <PrivateStyledTooltip
            open={disabled || readOnly ? false : isOpen}
            slotProps={{
              popper: {
                modifiers: [
                  {
                    name: 'offset',
                    options: {
                      offset: [0, error && errorHelperText ? 8 : -14],
                    },
                  },
                ],
              },
            }}
            title={
              <PrivateStaticDatePicker
                {...otherProps}
                ref={privateStaticDatePickerRef}
                type={type}
                time={time}
                value={value}
                availableDate={availableDate}
                minDate={minDate}
                maxDate={maxDate}
                disablePast={disablePast}
                disableFuture={disableFuture}
                hours={hours}
                minutes={minutes}
                seconds={seconds}
                minuteInterval={minuteInterval}
                secondInterval={secondInterval}
                showDaysOutsideCurrentMonth={showDaysOutsideCurrentMonth}
                onChange={handleChange}
                onAccept={() => !time && setIsOpen(false)}
                onClose={() => setIsOpen(false)}
              />
            }
          >
            <div style={{ display: fullWidth ? 'block' : 'inline-block' }}>
              <DesktopDatePicker
                value={inputValue}
                label={labelIcon ? <PIconText icon={labelIcon}>{initLabel}</PIconText> : initLabel}
                open={false}
                format={format ? format : getDateTimeFormat(type, time)}
                disabled={disabled}
                readOnly={readOnly}
                minDate={minDate}
                maxDate={maxDate}
                disablePast={disablePast}
                disableFuture={disableFuture}
                onClose={() => setIsOpen(false)}
                onError={(reason) => (datePickerErrorRef.current = reason)}
                onChange={(newValue) => handleChange('date', newValue)}
                slotProps={slotProps}
                showDaysOutsideCurrentMonth={showDaysOutsideCurrentMonth}
                {...otherProps}
              />
            </div>
          </PrivateStyledTooltip>
          {!formColWithHelperText && (helperText || (error && errorHelperText)) && (
            <FormHelperText error={error} style={{ marginLeft: variant === 'standard' ? 0 : 14 }}>
              {error && !!errorHelperText ? errorHelperText : helperText}
            </FormHelperText>
          )}
        </div>
      </ClickAwayListener>
    </LocalizationProvider>
  );
};
const PrivateDatePicker = (props: Props) => <PrivateDatePickerInternal {...props} />;

export default PrivateDatePicker;
