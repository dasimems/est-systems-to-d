import { create } from "zustand";
import { v4 as uuidv4 } from "uuid";
import { createMMKV } from "react-native-mmkv";
import { createJSONStorage, persist } from "zustand/middleware";

const storage = createMMKV({
  id: "task-storage",
});

const zustandStorage = createJSONStorage(() => ({
  setItem: (name, value) => {
    return storage.set(name, value);
  },
  getItem: (name) => {
    const value = storage.getString(name);
    return value ?? null;
  },
  removeItem: (name) => {
    return storage.remove(name);
  },
}));

export enum ETaskStatus {
  PENDING = "pending",
  COMPLETED = "completed",
}

export type TTaskCreatePayload = {
  title: string;
  description?: string;
  endAt: Date;
};

export type TTask = {
  id: string;
  title: string;
  description?: string;
  endAt: Date;
  status: ETaskStatus;
  createdAt: Date;
  updatedAt?: Date;
};

type TTaskStoreState = {
  tasks: TTask[];
};

export type TaskStoreActions = {
  updateTask: (id: string, task: Partial<TTaskCreatePayload>) => void;
  deleteTask: (id: string) => void;
  markAsCompleted: (id: string) => void;
  markAsPending: (id: string) => void;
  createTask: (task: TTaskCreatePayload) => void;
  createBulkTasks: (tasks: TTaskCreatePayload[]) => void;
};

type TTaskStore = TTaskStoreState & TaskStoreActions;

const initialState: TTaskStoreState = {
  tasks: [],
};

const useTaskStore = create<TTaskStore>()(
  persist(
    (set) => ({
      ...initialState,
      updateTask: (id, taskPayload) =>
        set((state) => {
          const newTaskList = state?.tasks?.map((task) => {
            if (task?.id === id) {
              return { ...task, ...taskPayload };
            }
            return task;
          });
          return { tasks: newTaskList };
        }),
      deleteTask: (id) =>
        set((state) => {
          const newTaskList = state?.tasks?.filter((task) => task?.id !== id);
          return { tasks: newTaskList };
        }),
      markAsCompleted: (id) =>
        set((state) => {
          const newTaskList = state?.tasks?.map((task) => {
            if (task?.id === id) {
              return { ...task, status: ETaskStatus.COMPLETED };
            }
            return task;
          });
          return { tasks: newTaskList };
        }),
      markAsPending: (id) =>
        set((state) => {
          const newTaskList = state?.tasks?.map((task) => {
            if (task?.id === id) {
              return { ...task, status: ETaskStatus.PENDING };
            }
            return task;
          });
          return { tasks: newTaskList };
        }),
      createTask: (task) => {
        console.log("task", task);
        const id = new Date().getTime().toString();
        console.log("id", id);
        const newTask: TTask = {
          id,
          title: task?.title || "",
          description: task?.description || "",
          endAt: task?.endAt || new Date(),
          status: ETaskStatus.PENDING,
          createdAt: new Date(),
        };
        set((state) => {
          const newTaskList = [...state.tasks, newTask];
          return { tasks: newTaskList };
        });
      },
      createBulkTasks: (tasks) => {
        const newTasks: TTask[] = tasks.map((task, index) => ({
          id: `${new Date().getTime()}-${index}`,
          title: task?.title || "",
          description: task?.description || "",
          endAt: task?.endAt || new Date(),
          status: ETaskStatus.PENDING,
          createdAt: new Date(),
        }));
        set((state) => ({
          tasks: [...state.tasks, ...newTasks],
        }));
      },
    }),
    {
      name: "task-storage",
      storage: zustandStorage,
      partialize: (state) => ({
        tasks: state?.tasks,
      }),
    }
  )
);

export default useTaskStore;
