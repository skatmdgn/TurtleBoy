using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;

public class SelectBtManager : MonoBehaviour
{
    private GameObject main;
    public GameObject select;

    public GameObject catImg;
    public GameObject catTxt;

    public GameObject dogImg;
    public GameObject dogTxt;

    public GameObject frogImg;
    public GameObject frogTxt;

    public GameObject monkeyImg;
    public GameObject monkeyTxt;

    public GameObject mouseImg;
    public GameObject mouseTxt;

    public GameObject snakeImg;
    public GameObject snakeTxt;

    public GameObject txt;
    public GameObject hidden;

    public OpSoundManager sm;

    private void Start()
    {
        main = GetComponent<OpBtManager>().main;

        byte count = 0;

        if (Setting.set.um.clearCat)
        {
            ++count;
            catImg.transform.parent.GetComponent<Button>().interactable = false;
            catImg.SetActive(false);
            catTxt.SetActive(true);
        }

        if (Setting.set.um.clearDog)
        {
            ++count;
            dogImg.transform.parent.GetComponent<Button>().interactable = false;
            dogImg.SetActive(false);
            dogTxt.SetActive(true);
        }

        if (Setting.set.um.clearFrog)
        {
            ++count;
            frogImg.transform.parent.GetComponent<Button>().interactable = false;
            frogImg.SetActive(false);
            frogTxt.SetActive(true);
        }

        if (Setting.set.um.clearMonkey)
        {
            ++count;
            monkeyImg.transform.parent.GetComponent<Button>().interactable = false;
            monkeyImg.SetActive(false);
            monkeyTxt.SetActive(true);
        }

        if (Setting.set.um.clearMouse)
        {
            ++count;
            mouseImg.transform.parent.GetComponent<Button>().interactable = false;
            mouseImg.SetActive(false);
            mouseTxt.SetActive(true);
        }

        if (Setting.set.um.clearSnake)
        {
            ++count;
            snakeImg.transform.parent.GetComponent<Button>().interactable = false;
            snakeImg.SetActive(false);
            snakeTxt.SetActive(true);
        }

        if (count == 6)
        {
            txt.SetActive(false);
            hidden.SetActive(true);
        }
    }

    public void CallStartBt()
    {
        main.SetActive(!main.activeSelf);
        select.SetActive(!select.activeSelf);
    }

    public void CallStageBt(int i)
    {
        sm.bgm.Stop();
        Setting.set.LoadScene(i);
    }
}
