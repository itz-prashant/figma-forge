import ProjectPage from "../_components/ProjectPage";

type Props = {
  params: Promise<{
    projectId: string;
  }>;
};

const page = async ({params}: Props) => {
    const {projectId} = await params
  return (
   <ProjectPage projectId={projectId}/>
  )
}

export default page
