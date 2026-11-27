import { useState } from "react";
import {
  Box,
  Button,
  Flex,
  Heading,
  HStack,
  IconButton,
  Tab,
  TabList,
  Tabs,
  Text,
  useColorMode,
  useColorModeValue,
  VStack,
} from "@chakra-ui/react";
import { ArrowBackIcon, MoonIcon, SunIcon } from "@chakra-ui/icons";
import { Link as RouterLink } from "react-router-dom";
import { coffeeRecipeGroups } from "../utils/constants";
import { CoffeeRecipe } from "../components/coffee-recipe";

const METHOD_LABELS: Record<string, string> = {
  v60: "V60",
  aeropress: "AeroPress",
  percolator: "Percolator",
};

export const Coffee = () => {
  const [methodIdx, setMethodIdx] = useState(0);
  const [cupIdx, setCupIdx] = useState(0);

  const { colorMode, toggleColorMode } = useColorMode();
  const cardBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "whiteAlpha.200");
  const mutedText = useColorModeValue("gray.600", "gray.400");

  const activeGroup = coffeeRecipeGroups[methodIdx] ?? coffeeRecipeGroups[0];
  const activeRecipe = activeGroup.recipes[cupIdx] ?? activeGroup.recipes[0];

  const handleMethodChange = (index: number) => {
    setMethodIdx(index);
    setCupIdx(0);
  };

  return (
    <VStack align="stretch" spacing={6} w="100%" maxW="720px" mx="auto" py={2}>
      <Flex align="center" justify="space-between">
        <Button
          as={RouterLink}
          to="/"
          size="sm"
          variant="ghost"
          leftIcon={<ArrowBackIcon />}
        >
          Home
        </Button>
        <IconButton
          isRound
          aria-label="color-mode"
          variant="ghost"
          onClick={toggleColorMode}
          icon={colorMode === "light" ? <MoonIcon /> : <SunIcon />}
        />
      </Flex>

      <Box textAlign="center">
        <Heading size="xl" mb={2}>
          Coffee Reference
        </Heading>
        <Text fontSize="md" color={mutedText}>
          My go-to brew recipes with step-by-step timings and a built-in timer.
        </Text>
      </Box>

      <VStack spacing={3}>
        <Tabs
          index={methodIdx}
          onChange={handleMethodChange}
          align="center"
          variant="soft-rounded"
          colorScheme="orange"
        >
          <TabList gap={2} flexWrap="wrap" justifyContent="center">
            {coffeeRecipeGroups.map((group) => (
              <Tab key={group.name} px={4} py={2} fontWeight="semibold">
                {METHOD_LABELS[group.name] ?? group.name}
              </Tab>
            ))}
          </TabList>
        </Tabs>

        <HStack spacing={2} flexWrap="wrap" justify="center">
          {activeGroup.recipes.map((recipe, idx) => {
            const isSelected = idx === cupIdx;
            return (
              <Button
                key={`${activeGroup.name}-${recipe.yields}`}
                size="sm"
                borderRadius="full"
                colorScheme="orange"
                variant={isSelected ? "solid" : "outline"}
                onClick={() => setCupIdx(idx)}
              >
                {recipe.yields} {recipe.yields === 1 ? "Cup" : "Cups"}
              </Button>
            );
          })}
        </HStack>
      </VStack>

      <Box
        borderWidth="1px"
        borderColor={borderColor}
        borderRadius="xl"
        bg={cardBg}
        p={5}
      >
        <CoffeeRecipe
          key={`${activeGroup.name}-${activeRecipe.yields}`}
          coffee={activeRecipe}
          allowScaling={activeGroup.name === "v60"}
        />
      </Box>
    </VStack>
  );
};
