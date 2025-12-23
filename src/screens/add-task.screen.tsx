import { ScrollView, StyleSheet, Text, View } from "react-native";
import React, { memo, useCallback, useEffect } from "react";
import ContainerComponent from "@/components/container/container.component";
import HeaderComponent from "@/components/header/header.component";
import CalendarComponent from "@/components/calendar/calendar.component";
import { Controller, useForm } from "react-hook-form";
import joi from "joi";
import { joiResolver } from "@hookform/resolvers/joi";
import useTaskStore, { TTaskCreatePayload } from "@/stores/task.store";
import KeyboardViewLayout from "@/components/keyboard-view/keyboard-view.layout";
import InputFieldComponent from "@/components/form/input-field/input-field.component";
import ButtonComponent from "@/components/button/button.component";
import { showMessage } from "react-native-flash-message";
import { formatDate } from "date-fns";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { TNavigationStackParamList } from "@/navigation/navigation-container";

const schema = joi
  .object<TTaskCreatePayload>({
    title: joi.string().required().messages({
      "string.empty": "Title is required",
      "string.required": "Title is required",
      "any.required": "Title is required",
    }),
    description: joi.string().allow("").optional(),
    endAt: joi
      .date()
      .required()
      .min(formatDate(new Date(), "yyyy-MM-dd"))
      .messages({
        "date.required": "End date is required",
        "any.required": "End date is required",
        "date.min": "End date must be in the future",
        "date.base": "End date must be a valid date",
        "date.iso": "End date must be a valid date",
        "date.format": "End date must be a valid date",
        "date.invalid": "End date must be a valid date",
      }),
  })
  .messages({
    "object.required": "All fields are required",
    "string.empty": "This field is required",
    "date.required": "End date is required",
  });

const defaultValues: TTaskCreatePayload = {
  title: "",
  description: "",
  endAt: new Date(),
};

const AddTaskScreen = () => {
  const { goBack } = useNavigation();
  const addTask = useTaskStore((state) => state?.createTask);
  const updateTask = useTaskStore((state) => state?.updateTask);
  const {
    control,
    handleSubmit,
    reset,
    formState: { isValid },
  } = useForm({
    resolver: joiResolver(schema),
    defaultValues,
    mode: "onChange",
  });
  const { params } =
    useRoute<RouteProp<TNavigationStackParamList, "add-task">>();
  const id = params?.id;
  const details = useTaskStore((state) =>
    state?.tasks?.find((task) => task?.id === id)
  );
  const onSubmit = useCallback(
    (data: TTaskCreatePayload) => {
      try {
        if (id) {
          updateTask(id, data);
          showMessage({
            message: "Task updated successfully",
            type: "success",
            duration: 3000,
          });
          goBack();
          return;
        }
        addTask(data);
        reset();
        showMessage({
          message: "Task added successfully",
          type: "success",
          duration: 3000,
        });
      } catch (error) {
        showMessage({
          message: (error as Error)?.message || "Failed to add task",
          type: "danger",
          duration: 3000,
        });
      }
    },
    [reset, goBack, id]
  );
  useEffect(() => {
    if (details) {
      reset({
        title: details?.title || "",
        description: details?.description || "",
        endAt: details?.endAt || new Date(),
      });
    }
  }, [details, reset]);
  return (
    <ContainerComponent isSafeAreaView>
      <HeaderComponent
        title={id ? "Edit Task" : "Add Task"}
        showBackButton
        className="px-horizontal py-4"
      />
      <KeyboardViewLayout className="flex-1" contentContainerClassName="flex-1">
        <ContainerComponent>
          <ScrollView
            showsVerticalScrollIndicator={false}
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerClassName="px-horizontal gap-6"
          >
            <Controller
              control={control}
              name="title"
              render={({
                field: { value, onChange },
                fieldState: { error },
              }) => (
                <InputFieldComponent
                  label="Title"
                  value={value}
                  onChangeText={onChange}
                  error={error?.message}
                  placeholder="E.G. Buy groceries"
                />
              )}
            />
            <Controller
              control={control}
              name="description"
              render={({
                field: { value, onChange },
                fieldState: { error },
              }) => (
                <InputFieldComponent
                  label="Description"
                  value={value}
                  onChangeText={onChange}
                  multiline
                  error={error?.message}
                  placeholder="E.G. Buy Brocoli, Milk, etc."
                  inputClassName="max-h-24"
                />
              )}
            />
            <Controller
              control={control}
              name="endAt"
              render={({ field: { value, onChange } }) => (
                <CalendarComponent
                  label="End Date"
                  selectedDate={value}
                  onDateSelect={onChange}
                />
              )}
            />
            <ButtonComponent onPress={handleSubmit(onSubmit)}>
              {id ? "Update Task" : "Add Task"}
            </ButtonComponent>
          </ScrollView>
        </ContainerComponent>
      </KeyboardViewLayout>
    </ContainerComponent>
  );
};

export default memo(AddTaskScreen);

const styles = StyleSheet.create({});
