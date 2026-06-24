<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import registerTheme from "@utils/registerTheme";
import fetchNui from "@utils/fetchNui";
import { theme } from "@stores/theme";
import { useNuiEvent } from "@composables/useNuiEvent";
import { useKeyboard } from "@composables/useKeyboard";
import Trophy from "@icons/Trophy.vue";
import Close from "@icons/Close.vue";

const audioCache = {};

const show = ref(false);
const hitAngles = ref([]);
const rotation = ref(-90);
const direction = ref(1);
const duration = ref(60000);
const frozenTime = ref(null);
const points = ref(0);
const spinning = ref(true);
const speed = ref(1.5);
const playable = ref(true);
const timerInterval = ref(null);
const resultTimeout = ref(null);
const rafId = ref(null);
const lines = ref([]);
const dots = ref([]);
const status = ref("default");
const totalPoints = ref(points.value);
const title = ref("Jogo das Hastes");
const description = ref("Conclua o jogo e vença a missão");

const playSound = (name) => {
  let audio = audioCache[name];
  if (!audio) {
    audio = new Audio();
    audio.src = `./sounds/${name}`;
    audio.load();
    audioCache[name] = audio;
  }
  audio.volume = 0.2;
  audio.currentTime = 0;
  audio.play();
};

const counterTail = computed(() => {
  const arr = [];
  if (totalPoints.value > 0) arr.push(totalPoints.value);
  if (totalPoints.value - 1 > 0) arr.push(totalPoints.value - 1);
  return arr;
});

const timeText = computed(() => {
  const ms = frozenTime.value !== null ? frozenTime.value : duration.value;
  const sec = Math.floor(ms / 1000);
  const cs = Math.floor((ms % 1000) / 10);
  return `${sec.toString().padStart(2, "0")}:${cs.toString().padStart(2, "0")}`;
});

const headerTimeClass = computed(() =>
  status.value === "error"
    ? "text-reject-background"
    : status.value === "success"
      ? "text-accept-background"
      : theme.value.grayscale
        ? "text-white"
        : "text-main",
);

const circleClass = computed(() =>
  status.value === "error"
    ? "bg-reject-background shadow-reject-background"
    : status.value === "success"
      ? "bg-accept-background shadow-accept-background"
      : theme.value.grayscale
        ? "bg-white shadow-white"
        : "bg-main shadow-main",
);

const counterClass = computed(() =>
  status.value === "error"
    ? "bg-reject-background text-reject-letter"
    : status.value === "success"
      ? "bg-accept-background text-accept-letter"
      : theme.value.grayscale
        ? "bg-white text-from"
        : "bg-main text-mainText",
);

const ringInner = computed(() =>
  status.value === "error"
    ? "ring-reject-background"
    : status.value === "success"
      ? "ring-accept-background"
      : theme.value.grayscale
        ? "ring-white"
        : "ring-main",
);

function start(payload) {
  title.value = payload.Title;
  description.value = payload.Description;
  points.value = payload.Points;
  totalPoints.value = payload.Points;
  duration.value = 1000 * payload.Duration;
  speed.value = payload.Speed;
  reset();
  if (timerInterval.value) clearInterval(timerInterval.value);
  timerInterval.value = setInterval(() => {
    if (duration.value > 0) {
      duration.value -= 10;
    } else {
      if (timerInterval.value) clearInterval(timerInterval.value);
      spinning.value = false;
      playable.value = false;
      status.value = "error";
      frozenTime.value = 0;
      lines.value.forEach((line) => {
        line.class = "!bg-reject-background";
      });
      dots.value.forEach((dot) => {
        dot.class = "!bg-reject-background";
      });
      playSound("lose.mp3");
      resultTimeout.value = setTimeout(() => {
        fetchNui("Failure");
        show.value = false;
        reset();
      }, 2000);
    }
  }, 10);
}

function animate() {
  if (spinning.value) {
    rotation.value += direction.value * speed.value;
    rafId.value = requestAnimationFrame(animate);
  }
}

function reset() {
  lines.value = [];
  dots.value = [];
  hitAngles.value = [];
  status.value = "default";
  spinning.value = true;
  playable.value = true;
  frozenTime.value = null;
  if (resultTimeout.value) {
    clearTimeout(resultTimeout.value);
    resultTimeout.value = null;
  }
  if (rafId.value) cancelAnimationFrame(rafId.value);
  animate();
}

function handleClick() {
  if (!playable.value || totalPoints.value === 0) return;

  const angle = rotation.value % 360;
  const slot = Math.round(angle / 10) % 36;

  if (hitAngles.value.includes(slot)) {
    spinning.value = false;
    playable.value = false;
    status.value = "error";
    frozenTime.value = duration.value;
    if (timerInterval.value) clearInterval(timerInterval.value);
    lines.value.forEach((line) => {
      line.class = "!bg-reject-background";
    });
    dots.value.forEach((dot) => {
      dot.class = "!bg-reject-background";
    });
    playSound("lose.mp3");
    resultTimeout.value = setTimeout(() => {
      fetchNui("Failure");
      show.value = false;
      reset();
    }, 2000);
    return;
  }

  if (totalPoints.value - 1 >= 0) totalPoints.value--;
  hitAngles.value.push(slot);

  const deg = 10 * slot;
  const lineRot = deg < 0 ? `${Math.abs(deg)}deg` : `-${deg}deg`;
  lines.value.push({
    class: "",
    style: { width: "11.25rem", transform: `rotate(${lineRot})` },
  });

  const dx = 180 * Math.cos((deg * Math.PI) / 180);
  const dy = 180 * Math.sin((deg * Math.PI) / 180);
  dots.value.push({
    class: "absolute",
    style: {
      left: `calc(50% + ${dx / 16}rem)`,
      top: `calc(50% - ${dy / 16}rem)`,
    },
  });

  direction.value = -direction.value;
  points.value--;

  if (points.value === 0) {
    spinning.value = false;
    playable.value = false;
    status.value = "success";
    frozenTime.value = duration.value;
    if (timerInterval.value) clearInterval(timerInterval.value);
    lines.value.forEach((line) => {
      line.class = "!bg-accept-background";
    });
    dots.value.forEach((dot) => {
      dot.class = "!bg-accept-background";
    });
    playSound("win.mp3");
    resultTimeout.value = setTimeout(() => {
      fetchNui("Success");
      show.value = false;
      reset();
    }, 2000);
  } else {
    playSound("success.mp3");
  }
}

useNuiEvent("Open", (payload) => {
  show.value = true;
  start(payload);
});

useKeyboard("Escape", () => {
  if (show.value) {
    show.value = false;
    fetchNui("Failure");
  }
});

onMounted(() => {
  registerTheme({
    main: {
      rgb: true,
      fromTo: true,
      hover: true,
      grayscaleCheck: true,
      default: "#5865f2",
    },
    mainText: { rgb: true, default: "#ffffff" },
    "accept-letter": { rgb: true, default: "#ffffff" },
    "accept-background": { rgb: true, hover: true, default: "#3fa466" },
    "reject-letter": { rgb: true, default: "#ffffff" },
    "reject-background": { rgb: true, hover: true, default: "#ad4443" },
  });
  document.addEventListener("click", handleClick);
});

onUnmounted(() => {
  document.removeEventListener("click", handleClick);
  if (timerInterval.value) clearInterval(timerInterval.value);
  if (rafId.value) cancelAnimationFrame(rafId.value);
});
</script>

<template>
  <div class="size-full flex items-center justify-center">
    <Transition name="zoom">
      <div
        v-if="show"
        :class="[
          'w-[36rem] h-[40rem] bg-from/90 ring-2 rounded-xl absolute flex justify-center items-center',
          status === 'error'
            ? 'ring-reject-background'
            : status === 'success'
              ? 'ring-accept-background'
              : 'ring-white/20',
        ]"
      >
        <div
          :class="[
            'absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 size-40 rounded-full flex justify-center items-center text-center z-20 transition-all duration-300 overflow-hidden shadow-circle',
            circleClass,
          ]"
        >
          <div
            class="absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 size-full rounded-full bg-gradient-radial from-black/50"
          ></div>
          <div class="relative z-10 text-5xl font-bold">
            <Trophy
              v-if="status === 'success'"
              class="size-12 text-accept-letter"
            />
            <Close
              v-else-if="status === 'error'"
              class="size-12 text-reject-letter"
            />
            <p v-else :class="theme.grayscale ? 'text-from' : 'text-mainText'">
              {{ hitAngles.length }}
            </p>
          </div>
        </div>

        <div
          class="absolute w-full top-0 left-0 flex items-center justify-between px-8 pt-6"
        >
          <div>
            <h1 class="text-lg font-bold">{{ title }}</h1>
            <p class="text-sm text-white/50">{{ description }}</p>
          </div>
          <div :class="['text-xl font-bold', headerTimeClass]">{{
            timeText
          }}</div>
        </div>

        <div class="relative rotate-90">
          <div
            class="relative rounded-full flex justify-center items-center z-10"
            :style="{ transform: `rotate(${rotation}deg)` }"
          >
            <div
              class="absolute w-full h-full flex items-center justify-center z-10"
              ref="circleLinksRef"
            >
              <div
                v-for="(line, i) in lines"
                :key="`line-${i}`"
                :class="[
                  'absolute h-2 origin-left left-1/2 -translate-x-1/2 z-[1] transition-all',
                  [theme.grayscale ? 'bg-white' : 'bg-main', line.class],
                ]"
                :style="line.style"
              ></div>
              <div
                v-for="(dot, i) in dots"
                :key="`dot-${i}`"
                :class="[
                  'size-5 rounded-full absolute z-50 -translate-x-1/2 -translate-y-1/2 transition-all',
                  [theme.grayscale ? 'bg-white' : 'bg-main', dot.class],
                ]"
                :style="dot.style"
              >
                <div
                  :class="[
                    'absolute top-0 left-0 size-full bg-black/30 rounded-full ring-2 transition-all',
                    ringInner,
                  ]"
                ></div>
              </div>
            </div>
          </div>
        </div>

        <div
          class="flex flex-col gap-2 absolute bottom-4 left-1/2 -translate-x-1/2 h-[3.625rem]"
        >
          <TransitionGroup name="fade">
            <div
              v-for="point in counterTail"
              :key="point"
              :class="[
                'relative overflow-hidden size-6 min-w-6 min-h-6 rounded-full font-bold flex items-center justify-center transition-all',
                counterClass,
              ]"
            >
              <div
                :class="[
                  'absolute top-0 left-0 size-full bg-black/30 rounded-full ring-2 transition-all',
                  ringInner,
                ]"
              ></div>
              <p class="relative z-10">{{ point }}</p>
            </div>
          </TransitionGroup>
        </div>
      </div>
    </Transition>
  </div>
</template>
