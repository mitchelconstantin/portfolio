import { useEffect, useState } from "react";
import {
  Badge,
  Box,
  Button,
  Divider,
  Flex,
  HStack,
  Icon,
  IconButton,
  Link,
  List,
  ListItem,
  NumberInput,
  NumberInputField,
  Text,
  useColorModeValue,
  VStack,
} from "@chakra-ui/react";
import {
  AddIcon,
  CheckCircleIcon,
  ExternalLinkIcon,
  MinusIcon,
  RepeatIcon,
} from "@chakra-ui/icons";
import { CiCoffeeBean } from "react-icons/ci";
import { ICoffeeRecipe } from "../utils/types";

const V60_GRAMS_PER_LITER = 60;

const parseMmSs = (value?: string): number | null => {
  if (!value) return null;
  const parts = value.split(":").map(Number);
  if (parts.length !== 2 || parts.some(Number.isNaN)) return null;
  return parts[0] * 60 + parts[1];
};

const formatTimer = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

const scaleGramsInText = (text: string, factor: number): string => {
  if (Math.abs(factor - 1) < 0.0001) return text;
  return text.replace(/(\d+(?:\.\d+)?)g\b/g, (_match, numStr) => {
    const scaled = Math.round(parseFloat(numStr) * factor);
    return `${scaled}g`;
  });
};

export const CoffeeRecipe = ({
  coffee,
  allowScaling = false,
}: {
  coffee: ICoffeeRecipe;
  allowScaling?: boolean;
}) => {
  const baseCoffee = coffee.coffeeGrams ?? 15;
  const [grounds, setGrounds] = useState(baseCoffee);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});

  const cardBg = useColorModeValue("gray.50", "whiteAlpha.50");
  const stickyBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "whiteAlpha.200");
  const mutedText = useColorModeValue("gray.600", "gray.400");
  const activeStepBg = useColorModeValue("orange.50", "rgba(237, 137, 54, 0.16)");
  const activeBorder = useColorModeValue("orange.300", "orange.400");
  const doneStepBg = useColorModeValue("green.50", "rgba(72, 187, 120, 0.12)");

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const toggleStep = (idx: number) => {
    setCompletedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const resetTimer = () => {
    setRunning(false);
    setElapsed(0);
    setCompletedSteps({});
  };

  const canScale = allowScaling && Boolean(coffee.coffeeGrams && coffee.waterGrams);
  const scaleFactor = canScale ? grounds / baseCoffee : 1;
  const targetWater = canScale
    ? Math.round((grounds * 1000) / V60_GRAMS_PER_LITER)
    : coffee.waterGrams;

  const displayDescription = coffee.description
    ? canScale
      ? scaleGramsInText(coffee.description, scaleFactor)
      : coffee.description
    : undefined;

  const hasTimestamps = Boolean(coffee.steps?.some((s) => s.start || s.end));

  return (
    <VStack align="stretch" spacing={4} textAlign="left">
      {displayDescription && (
        <Text fontSize="sm" color={mutedText} lineHeight="tall">
          {displayDescription}
        </Text>
      )}

      {canScale && (
        <Flex
          wrap={{ base: "wrap", sm: "nowrap" }}
          align="center"
          justify="space-between"
          gap={2}
          p={3}
          bg={cardBg}
          borderWidth="1px"
          borderColor={borderColor}
          borderRadius="lg"
        >
          <HStack spacing={1.5} flexShrink={0}>
            <Text fontSize="sm" fontWeight="semibold" mr={1}>
              Grounds
            </Text>
            <IconButton
              aria-label="Decrease coffee grounds"
              icon={<MinusIcon />}
              size="xs"
              variant="outline"
              onClick={() => setGrounds((g) => Math.max(5, g - 1))}
              isDisabled={grounds <= 5}
            />
            <NumberInput
              size="sm"
              w="54px"
              min={5}
              max={100}
              value={grounds}
              onChange={(_, val) => {
                if (!Number.isNaN(val)) {
                  setGrounds(Math.max(5, Math.min(100, Math.round(val))));
                }
              }}
            >
              <NumberInputField px={1} textAlign="center" fontWeight="bold" />
            </NumberInput>
            <Text fontSize="sm" fontWeight="medium" color={mutedText}>
              g
            </Text>
            <IconButton
              aria-label="Increase coffee grounds"
              icon={<AddIcon />}
              size="xs"
              variant="outline"
              onClick={() => setGrounds((g) => Math.min(100, g + 1))}
              isDisabled={grounds >= 100}
            />
          </HStack>

          <HStack spacing={2} flexShrink={0}>
            <Badge colorScheme="blue" px={2} py={1} borderRadius="md" fontSize="xs">
              Water: {targetWater}g / mL
            </Badge>
            <Badge colorScheme="orange" variant="subtle" px={2} py={1} borderRadius="md" fontSize="xs">
              1:16.7 · 60 g/L
            </Badge>
            <IconButton
              aria-label={`Reset grounds to ${baseCoffee}g`}
              title={`Reset to ${baseCoffee}g`}
              icon={<RepeatIcon />}
              size="xs"
              variant="ghost"
              isDisabled={grounds === baseCoffee}
              onClick={() => setGrounds(baseCoffee)}
            />
          </HStack>
        </Flex>
      )}

      {coffee.reference && (
        <Box fontSize="xs" color={mutedText}>
          Source:{" "}
          {coffee.reference.link ? (
            <Link
              href={coffee.reference.link}
              isExternal
              color="orange.400"
              fontWeight="medium"
            >
              {coffee.reference.name} <ExternalLinkIcon mx="2px" />
            </Link>
          ) : (
            <Text as="span" fontWeight="medium">
              {coffee.reference.name}
            </Text>
          )}
        </Box>
      )}

      <Divider borderColor={borderColor} />

      <List spacing={2}>
        {coffee.steps?.map((step, idx) => {
          const startSec = parseMmSs(step.start);
          const endSec = parseMmSs(step.end);
          const isActive =
            running &&
            hasTimestamps &&
            startSec !== null &&
            elapsed >= startSec &&
            (endSec === null || elapsed <= endSec);
          const isDone = Boolean(completedSteps[idx]);
          const stepText = canScale
            ? scaleGramsInText(step.description, scaleFactor)
            : step.description;

          return (
            <ListItem
              key={`${idx}-${step.description}`}
              onClick={() => toggleStep(idx)}
              cursor="pointer"
              p={3}
              borderRadius="md"
              borderWidth="1px"
              borderColor={isActive ? activeBorder : borderColor}
              bg={isActive ? activeStepBg : isDone ? doneStepBg : "transparent"}
              transition="all 0.15s ease"
              _hover={{ borderColor: activeBorder }}
            >
              <Flex align="flex-start" gap={3}>
                <Icon
                  as={isDone ? CheckCircleIcon : CiCoffeeBean}
                  color={isDone ? "green.400" : isActive ? "orange.400" : "orange.300"}
                  boxSize={5}
                  mt="2px"
                  flexShrink={0}
                />
                <Box flex="1">
                  <Flex align="center" gap={2} wrap="wrap" mb={step.start ? 1 : 0}>
                    {(step.start || step.end) && (
                      <Badge
                        colorScheme={isActive ? "orange" : "gray"}
                        fontFamily="mono"
                        fontSize="xs"
                        borderRadius="md"
                        px={2}
                      >
                        {step.start ?? "00:00"}
                        {step.end ? ` – ${step.end}` : ""}
                      </Badge>
                    )}
                    {isActive && (
                      <Badge colorScheme="orange" variant="solid" fontSize="2xs">
                        NOW
                      </Badge>
                    )}
                  </Flex>
                  <Text
                    fontSize="sm"
                    textDecoration={isDone ? "line-through" : "none"}
                    opacity={isDone ? 0.65 : 1}
                  >
                    {stepText}
                  </Text>
                </Box>
              </Flex>
            </ListItem>
          );
        })}
      </List>

      <Box
        position="sticky"
        bottom={4}
        zIndex={10}
        pt={2}
      >
        <Flex
          wrap="wrap"
          align="center"
          justify="space-between"
          gap={3}
          p={3}
          bg={stickyBg}
          borderWidth="1px"
          borderColor={running ? activeBorder : borderColor}
          borderRadius="xl"
          boxShadow="lg"
        >
          <HStack spacing={3}>
            <Text
              fontFamily="mono"
              fontSize="2xl"
              fontWeight="bold"
              letterSpacing="tight"
              minW="72px"
            >
              {formatTimer(elapsed)}
            </Text>
            <Button
              size="sm"
              colorScheme={running ? "orange" : "teal"}
              onClick={() => setRunning((r) => !r)}
            >
              {running ? "Pause" : elapsed > 0 ? "Resume" : "Start Timer"}
            </Button>
          </HStack>

          <Button
            size="sm"
            variant="ghost"
            leftIcon={<RepeatIcon />}
            onClick={resetTimer}
            isDisabled={elapsed === 0 && !running && Object.keys(completedSteps).length === 0}
          >
            Reset
          </Button>
        </Flex>
      </Box>
    </VStack>
  );
};
