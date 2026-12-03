import { ScreenContainer, ScreenHeader } from '@/components';
import {
  AppButton,
  AppCurrencySelection,
  AppDateTimePicker,
  AppErrorCard,
  AppInput,
  AppText,
} from '@/components/ui';
import { CreateBudgetInput } from '@/db/budgets';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { addNewBudget } from '@/store/slice/budgetSlice';
import { getUser } from '@/store/slice/userSlice';
import { colors } from '@/theme';
import {
  BUDGET_DESCRIPTION_MAX_LENGTH,
  BUDGET_NAME_MAX_LENGTH,
  budgetTextValidators,
  currencyValidators,
} from '@/utils/validators/budget';
import { validateInput } from '@/utils/validators/common';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { CardholderIcon, CaretLeftIcon, ProhibitIcon } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ErrorCardDetailProps } from '../transaction/createTransaction';

enum InputTextEnum {
  name = 'name',
  description = 'description',
  limitAmount = 'limitAmount',
}

const CreateBudget = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { userId } = useLocalSearchParams();
  const currentUser = useAppSelector(getUser);
  const [budget, setBudget] = useState<CreateBudgetInput | null>(null);
  const [limitAmount, setLimitAmount] = useState<string>('');
  const [touchedFields, setTouchedFields] = useState<Partial<Record<InputTextEnum, boolean>>>({});

  const hasValidLimit =
    limitAmount.trim() === '' || (Number.isFinite(Number(limitAmount)) && Number(limitAmount) > 0);

  const isBudgetValid =
    budget !== null &&
    budget.name.trim().length > 0 &&
    budget.startDate.trim().length > 0 &&
    hasValidLimit;

  const isCreateDisabled = !isBudgetValid;

  const [errorCards, setErrorCards] = useState<ErrorCardDetailProps>([]);

  function handleErrorCards(title: string, messages: string[]) {
    setErrorCards((prevCards) => {
      // Remove the previous card for this field.
      const remainingCards = prevCards.filter((card) => card.title !== title);

      // No errors remain for this field.
      if (messages.length === 0) {
        return remainingCards;
      }

      // Add the updated card.
      return [...remainingCards, { title, messages }];
    });
  }

  useEffect(() => {
    if (!currentUser || currentUser.id !== userId) return;

    const initialValues: CreateBudgetInput = {
      description: '',
      name: '',
      ownerId: userId,
      startDate: new Date().toISOString(),
      currency: 'INR',
      endDate: undefined,
      isShareable: false,
      limitAmount: undefined,
    };

    setBudget(initialValues);
  }, [userId, currentUser]);

  function handleInputText(inputEnum: InputTextEnum, value: string) {
    if (inputEnum === InputTextEnum.limitAmount) {
      setLimitAmount(value);

      setBudget((prev) => {
        if (!prev) return prev;

        return {
          ...prev,
          limitAmount: value.trim() === '' ? undefined : Number(value),
        };
      });

      return;
    }

    setBudget((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        [inputEnum]: value,
      };
    });
  }

  function handleStartDate(date: Date) {
    setBudget((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        startDate: date.toISOString(),
      };
    });

    const error = validateInput(date.toISOString() ?? '', budgetTextValidators.startDate ?? []);

    handleErrorCards('Start Date', error ? [error] : []);
  }

  function handleEndDate(date: Date) {
    setBudget((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        endDate: date.toISOString(),
      };
    });

    const error = validateInput(date.toISOString() ?? '', budgetTextValidators.endDate ?? []);

    handleErrorCards('End Date', error ? [error] : []);
  }

  function handleCurrency(newCurrency: CreateBudgetInput['currency']) {
    setBudget((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        currency: newCurrency,
      };
    });

    const error = validateInput(newCurrency ?? 'INR', currencyValidators ?? []);

    handleErrorCards('Currency', error ? [error] : []);
  }

  function handleInputBlur(inputType: InputTextEnum) {
    setTouchedFields((prev) => ({
      ...prev,
      [inputType]: true,
    }));
  }

  /*  
    to do inputs
    name: string; // done
    description: string; // done
    ownerId: string; // userId from the route
    startDate: string; //done
    endDate?: string | null | undefined; //done
    currency?: Currency = "string" // done
    limitAmount?: number | ... 1 more ... | undefined; // to do
    isShareable?: boolean | undefined; */ // this feature is for future releases after the MVP

  /*
   * TODO: Complete Create Budget form before implementing the Create Budget button
   *
   * 1. Validation and error handling
   *    - Add onBlur handling for Description and Limit Amount fields. -- done as the validators handle that and maxLimit thing handles the limit in the input too so that's why the error is never hit; although i can create a custom error which i track in onChangeText in the value that fn provides via its arg and track its length if that exceeds max limit show the error by creating a custom based error card and rendering it there with something like have your description under 100 chars only etc etc. for amount one thing i noticed when i pass the amount as -ve amount it just says amount required rather than that it should be more descriptive need to change the return string type of positiveamount validator in common.ts in src/utils/validators/ so need to have a look there
   *    - Ensure an empty optional Limit Amount is valid; validate non-empty values as positive amounts. --need to look into positiveamount validator will be a good idea or handleLimitAmount here
   *    - Validate End Date against Start Date (End Date must be on or after Start Date). yes this needs to be handled need to ponder that should i create a validator for it in validators or here
   *    - When Start Date changes, revalidate the existing End Date and handle invalid selections. -- this should call the logic / validator discussed in the above point
   *    - Keep inline field errors and error cards consistent. -- they're i guess until real world testing of the full app starts
   *
   * 2. Date picker behavior
   *    - Test future Start Dates and ensure the date picker opens on a valid date within its limits. -- it does as of now
   *    - Keep End Date optional and unset until the user selects one. -- yes that happens
   *    - Add a way to clear End Date after selecting it. -- we need to do that and should be handled by the parent comp rather than the picker comp or if picker comp then that should be handled need to first decide who should handle that
   *    - Verify date validation compares calendar days rather than timestamps. -- need to look into validators if that is what meant by this
   *
   * 3. Responsive UI and usability
   *    - Test the form on Moto G51 and smaller screens. -- testing on g51 and 2pro looks fine there
   *    - Verify the keyboard does not hide fields or action buttons. -- it doesn't however the back, home and all apps buttons the 3 button navigation that is current navigation in 2pro in there when in createBudget or createTransaction screen the create button extends below those buttons as those buttons are permanent not swipeable one feature
   *    - Make the form scrollable if its content exceeds the available screen height. the form is currently not that required as controlled and few fields are there
   *    - Test layout with expanded text inputs and visible error cards. -- created scroll specific things like text input and card not whole screen
   *
   * 4. Final verification
   *    - Test required Name, optional Description, optional Limit Amount,
   *      Start Date, optional End Date, and Currency selection.
   *    - Confirm future budget Start Dates remain allowed.
   *    - Keep isShareable false for the MVP; sharing is out of scope.
   *
   * 5. After completing the above, implement Create Budget:
   *    - Validate the complete form before submission.
   *    - Persist the budget and update the relevant store state.
   *    - Navigate back and verify the new budget appears correctly in the Budget tab.
   */

  function clearEndDate() {
    setBudget((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        endDate: undefined,
      };
    });
  }

  function clearStartDate() {
    setBudget((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        startDate: new Date().toISOString(),
      };
    });
  }

  async function handleCreateBudget() {
    // console.log('Create Budget Pressed');
    // console.log(budget);
    if (!budget) return;

    setTouchedFields({
      description: true,
      limitAmount: true,
      name: true,
    });

    // validating inputs
    // name
    const nameError = validateInput(budget.name, budgetTextValidators.name ?? []);

    // description
    const descriptionError = validateInput(
      budget.description,
      budgetTextValidators.description ?? []
    );

    // limitAmount
    const limitAmountError = validateInput(limitAmount, budgetTextValidators.limitAmount ?? []); // no default error as optional
    // start date
    const startDateError = validateInput(budget.startDate, budgetTextValidators.startDate ?? []);

    // end date
    const endDateError = budget.endDate
      ? validateInput(budget.endDate, budgetTextValidators.endDate ?? [])
      : null; // no default error as optional

    // currency
    const currencyError = budget.currency
      ? validateInput(budget.currency, currencyValidators)
      : 'Please select a currency for the budget.';

    // is Shareable error
    // todo after MVP 1.0

    // error cards for non-required fields other than name
    const nextErrorCards: ErrorCardDetailProps = [
      ...(descriptionError ? [{ title: 'Description', messages: [descriptionError] }] : []),
      ...(limitAmountError ? [{ title: 'Limit Amount', messages: [limitAmountError] }] : []),
      ...(startDateError ? [{ title: 'Start Date', messages: [startDateError] }] : []),
      ...(endDateError ? [{ title: 'End Date', messages: [endDateError] }] : []),
      ...(currencyError ? [{ title: 'Currency', messages: [currencyError] }] : []),
    ];

    setErrorCards(nextErrorCards);

    // stopping creation if errors
    const hasErrors = [
      nameError,
      descriptionError,
      limitAmountError,
      startDateError,
      endDateError,
      currencyError,
    ].some((error) => error !== null);

    // console.log({
    //   nameError,
    //   descriptionError,
    //   limitAmountError,
    //   startDateError,
    //   endDateError,
    //   currencyError,
    //   hasErrors,
    // });

    if (hasErrors) return;

    // prepare clean values
    const budgetPayload: CreateBudgetInput = {
      ...budget,
      name: budget.name.trim(),
      description: budget.description.trim(),
      limitAmount: limitAmount.trim() ? Number(limitAmount) : null,
    };

    // objectLogger('New Budget Payload', budgetPayload);

    try {
      await dispatch(addNewBudget(budgetPayload)).unwrap();

      // resetting state
      setBudget(null);
      setLimitAmount('');
      setTouchedFields({});
      setErrorCards([]);

      // returning back to previous screen
      router.back();
    } catch (error) {
      console.error('Failed to create budget:', error);

      handleErrorCards('Create Budget', [
        error instanceof Error ? error.message : 'Unable to create budget. Please try again.',
      ]);
    }
  }

  return (
    <ScreenContainer padding={0}>
      <ScreenHeader title="New Budget" />
      <View style={styles.form}>
        {/* text inputs */}
        <View>
          {/* budget name */}
          <AppInput
            label="Name"
            placeholder="What would it be called ?"
            keyboardType="default"
            maxLength={BUDGET_NAME_MAX_LENGTH}
            autoGrow
            maxAutoGrowHeight={60}
            value={budget?.name}
            onChangeText={(value) => handleInputText(InputTextEnum.name, value)}
            onBlur={() => handleInputBlur(InputTextEnum.name)}
            error={
              touchedFields.name
                ? (validateInput(budget?.name ?? '', budgetTextValidators?.name ?? []) ?? undefined)
                : undefined
            }
            enableClearing
          />
          {/* budget description */}
          <AppInput
            label="Description"
            placeholder="Description of the budget if any."
            keyboardType="default"
            maxLength={BUDGET_DESCRIPTION_MAX_LENGTH}
            autoGrow
            value={budget?.description}
            onChangeText={(value) => handleInputText(InputTextEnum.description, value)}
            onBlur={() => handleInputBlur(InputTextEnum.description)}
            error={
              touchedFields.description
                ? (validateInput(
                    budget?.description ?? '',
                    budgetTextValidators?.description ?? []
                  ) ?? undefined)
                : undefined
            }
            enableClearing
          />
          {/* budget limit amount */}
          <AppInput
            label="Limit Amount (Optional)"
            placeholder="Budget Limit Amount if any."
            keyboardType="decimal-pad"
            value={limitAmount}
            onChangeText={(value) => handleInputText(InputTextEnum.limitAmount, value)}
            onBlur={() => handleInputBlur(InputTextEnum.limitAmount)}
            error={
              touchedFields.limitAmount && limitAmount.trim() !== ''
                ? (validateInput(limitAmount, budgetTextValidators.limitAmount ?? []) ?? undefined)
                : undefined
            }
            enableClearing
          />
        </View>
        {/* field inputs */}
        <View style={styles.fields}>
          <View>
            <AppText>Start Date</AppText>
            <AppDateTimePicker
              date={budget?.startDate || new Date().toISOString()}
              dateHandler={handleStartDate}
              clearDateHandler={clearStartDate}
            />
          </View>
          <View>
            <AppText>End Date (Optional)</AppText>
            {/* to do optional end date picker with having limit more than of start date */}
            <AppDateTimePicker
              date={budget?.endDate || ''}
              dateHandler={handleEndDate}
              minDateLimit={budget?.startDate ? new Date(budget.startDate) : new Date()}
              clearDateHandler={clearEndDate}
            />
          </View>
          <View>
            <AppText>Currency</AppText>
            <AppCurrencySelection
              currency={budget?.currency ?? 'INR'}
              currencyHandler={handleCurrency}
            />
          </View>
        </View>
      </View>
      {/* error cards if any */}
      {errorCards.length > 0 && (
        <ScrollView style={styles.errors}>
          {errorCards?.map((cards) => (
            <AppErrorCard label={cards.title} messages={cards.messages} key={cards.title} />
          ))}
        </ScrollView>
      )}
      {/* buttons */}
      <View style={styles.buttons}>
        {/* cancel or Go Back button */}
        <AppButton
          label={!isCreateDisabled ? 'Cancel Budget' : 'Go Back'}
          icon={
            !isCreateDisabled ? (
              <ProhibitIcon weight="regular" />
            ) : (
              <CaretLeftIcon weight="regular" />
            )
          }
          style={isCreateDisabled ? styles.goBack : styles.cancelTransaction}
          onPress={() => router.back()}
        />
        {/* create budget button */}
        <AppButton
          label="Create Budget"
          icon={<CardholderIcon weight="regular" />}
          disabled={isCreateDisabled}
          onPress={handleCreateBudget}
        />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  form: {
    flex: 1,
    gap: 10,
    margin: 10,
  },
  buttons: {
    margin: 10,
    gap: 10,
  },
  goBack: { backgroundColor: colors.accentLavender },
  cancelTransaction: {
    backgroundColor: colors.statusError,
  },
  fields: {
    gap: 10,
  },
  errors: {
    flexGrow: 0,
    flexShrink: 1,
    maxHeight: 250,
    marginHorizontal: 10,
  },
});

export default CreateBudget;
